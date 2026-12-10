import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, RadioGroup, Radio, Tabs, Tab } from "@nextui-org/react";
import { EventTicket } from "@/utils/formInterface";
import InputField from "@/components/Input";
import { useState, useEffect, useMemo, PropsWithChildren, useContext, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faSave, faPlus } from "@fortawesome/free-solid-svg-icons";
import React from "react";
import { TicketProps, TicketPropsInputRequest } from "@/utils/globalInterface";
import fetch from "@/utils/fetch";
import { Box, Checkbox, Flex, Switch, Modal as ModalM, Stack, Button, Card, TextInput, UnstyledButton, Text, Popover, Overlay, Portal, HoverCard } from "@mantine/core";
import Seatmap from "@/components/Seatmap";
import { Icon } from "@iconify/react/dist/iconify.js";
import { isNotEmpty, useForm } from "@mantine/form";
import TicketContainer from "@/components/TicketContainer";
import { modals } from "@mantine/modals";
import { Guide } from "@/components/Guide";
import { notifications } from "@mantine/notifications";
import { Context } from "@/pages/dashboard/create-event";
import { useRouter } from "next/router";
import useLoggedUser from "@/utils/useLoggedUser";
import { formatPrice, parsePrice } from "@/utils/useFormattedPrice";

interface ModalProps {
  isOpen: boolean;
  setIsOpen(isOpen: boolean): void;
  ticket: EventTicket[];
  setTicket(form: EventTicket[]): void;
  endDate: string | null;
  data: EventTicket;
  idx?: number | null;
  setIdx: (idx?: number) => void;
  eventId?: number;
  addTicketModal?: boolean;
  eventStartTime?: string; // ✅ Tambah ini
  eventEndTime?: string; // ✅ Tambah ini
  onSuccess?(): void;
  startDate?: string | null;
  isAdmin?: boolean;
  sessions?: any[];
  onCreateSession?: (session: { session_name: string; session_date?: string; start_time?: string; end_time?: string; is_active?: number; status?: number; inventories?: any[] }) => void;
}

export default function ModalCreateTicket({
  isOpen,
  setIsOpen,
  ticket,
  setTicket,
  endDate,
  data,
  idx,
  setIdx,
  eventId,
  addTicketModal,
  eventStartTime, // ✅ Destructure props
  eventEndTime, // ✅ Destructure props
  onSuccess,
  startDate,
  isAdmin,
  sessions,
  onCreateSession,
}: ModalProps) {
  const defaultForm: EventTicket = {
    ticket_type: "",
    ticket_category_id: 1,
    ticket_category: "Festival",
    name: "",
    ticket_date: null,
    ticket_end: null,
    event_schedule_date: null,
    qty: 0,
    price: 0,
    description: "",
    starting_time: "00:00",
    ending_time: "00:00",
    is_promo: 0,
    promo_title: "",
    promo_price: 0,
    is_bundling: 0,
    bundling_qty: 0,
    is_soldout: 0,
    is_finish: 0,
    is_ready: 0,
    is_fullbook: 0,
    is_ots: 0,
    is_show: 0,
    is_session_ticket: 0,
    taken_seat: [],
  };
  const {
    values: form,
    setValues: setForm,
    validate,
    errors,
  } = useForm<EventTicket>({
    initialValues: defaultForm,
    validate: {
      ticket_type: isNotEmpty(),
      ticket_category_id: isNotEmpty(),
      ticket_category: isNotEmpty(),
      name: isNotEmpty(),
      ticket_date: isNotEmpty(),
      ticket_end: isNotEmpty(),
      event_schedule_date: isNotEmpty(),
      qty: isNotEmpty(),
      price: isNotEmpty(),
      starting_time: isNotEmpty(),
      ending_time: isNotEmpty(),
      // description: isNotEmpty(),
    },
  });
  const [step, setStep] = useState(0);
  const [isFullscreenSeatmap, setIsFullscreenSeatmap] = useState(false);
  const [openForm, setOpenForm] = useState<number | null>();
  const [selected, setSelected] = useState<number>();
  const [addSeatMap, setAddSeatMap] = useState(false);
  const [onSelectSeat, setOnSelectSeat] = useState<number>();
  const [onSelectReservedSeat, setOnSelectReservedSeat] = useState<number>();
  const [hoveredTicket, setHoveredTicket] = useState<number>();
  const [ticketSearch, setTicketSearch] = useState("");
  const [sessionMode, setSessionMode] = useState<'select' | 'new'>('new');
  const { seatmapData, eventData } = useContext(Context);
  const router = useRouter();
  const { slug } = router.query;
  const loggedUser = useLoggedUser();

  const hasSeatmapPermission = useMemo(() => {
    return loggedUser?.permissions?.some(p => p.module_id === 8) || false;
  }, [loggedUser]);

  // If user doesn't have seatmap permission, force category to Festival
  useEffect(() => {
    if (!hasSeatmapPermission && form.ticket_category === "Seated") {
      setForm({ ...form, ticket_category: "Festival" });
    }
  }, [hasSeatmapPermission, form.ticket_category]);

  useEffect(() => {
    setAddSeatMap(!!eventId);
  }, [eventId]);

  useEffect(() => {
    if (addTicketModal) {
      setOpenForm(null);
      //setAddSeatMap(false);
    }
  }, [addTicketModal]);

  useEffect(() => {
    if (typeof openForm == "number") {
      setForm(ticket[openForm]);
    } else {
      setForm({
        ...defaultForm,
        ...data,
        event_schedule_date: data.event_schedule_date || eventData?.start_date || endDate || null,
        ticket_end: data.ticket_end || endDate || null,
        ending_time: data.ending_time || eventEndTime || "00:00",
      });
    }
  }, [openForm, data, eventData, endDate, eventEndTime]);

  useEffect(() => {
    if (!!slug) setAddSeatMap(true);
  }, [slug]);

  // Auto-set sessionMode to 'select' when there are existing sessions
  useEffect(() => {
    const hasExistingSessions = ticket.some(t => t.session_name);
    if (hasExistingSessions && eventData?.is_session === 1) {
      setSessionMode('select');
    } else {
      setSessionMode('new');
    }
  }, [ticket, eventData?.is_session]);

  // --- Sesi tiket: toggle aktif + pilih sesi lama / buat sesi baru ---
  const isSessionTicketActive = Number(form.is_session_ticket ?? (form.session_name ? 1 : 0)) === 1;
  const effectiveSessionMode = (sessions?.length ?? 0) === 0 ? 'new' : sessionMode;

  const registerCreatedSession = () => {
    if (!isSessionTicketActive || effectiveSessionMode !== 'new' || !form.session_name) return;
    onCreateSession?.({
      session_name: form.session_name,
      session_date: form.session_date,
      start_time: form.start_time,
      end_time: form.end_time,
      is_active: 1,
      status: 1,
      inventories: [],
    });
  };

  const validateTicketSession = (): boolean => {
    if (!isSessionTicketActive) return true;
    if (!form.session_name) {
      notifications.show({ color: "red", message: "Pilih sesi atau isi nama sesi terlebih dahulu" });
      return false;
    }
    if (effectiveSessionMode === 'new' && (!form.session_date || !form.start_time || !form.end_time)) {
      notifications.show({ color: "red", message: "Tanggal dan waktu sesi wajib diisi" });
      return false;
    }
    return true;
  };

  const submitTicket = async () => {
    console.log("submit ticket", form);
    if (!validateTicketSession()) return;
    if (eventId == undefined) {
      // Offline mode: just update local state
      registerCreatedSession();
      if (typeof openForm === "number") {
        setTicket(ticket.map((e, i) => (i == openForm ? form : e)));
      } else {
        setTicket([...ticket, form]);
      }
      setIsOpen(false);
      setIdx(undefined);
    } else {
      // Edit mode: call API
      const isUpdate = typeof openForm === "number" && form.id;
      await fetch<TicketPropsInputRequest, any>({
        url: isUpdate ? `event-ticket/${form.id}` : `event-ticket`,
        method: isUpdate ? "PUT" : "POST",
        data: {
          ...form,
          event_id: String(eventId),
          available_seat_number: form.available_seat?.join(","),
          reserved_seat_number: form.reserved_seat?.join(","),
          seat_color: form.seat_color ?? "#194e9e",
        } as TicketPropsInputRequest,
        success: () => {
          registerCreatedSession();
          if (typeof openForm === "number") {
            setTicket(ticket.map((e, i) => (i == openForm ? form : e)));
          } else {
            setTicket([...ticket, form]);
          }
          setOpenForm(undefined);
          setIdx(undefined);
          onSuccess?.();

          notifications.show({
            message: isUpdate ? "Berhasil Update Tiket" : "Berhasil Tambah Tiket",
            color: "green",
          });
          setIsOpen(false);
        },
        error: () => { },
      });
    }
  };

  // useEffect(() => {
  //   setForm({ ...data });
  // }, [data]);

  const openSeatMap = useMemo(() => {
    return addSeatMap; // && (ticket.some(e => e.ticket_category == 'Seated') || (form.ticket_category == 'Seated'));
  }, [ticket, form, addSeatMap]);

  const handleSaveTicket = () => {
    // if (validate().hasErrors) return;
    console.log("handleSaveTicket", form);
    if (!validateTicketSession()) return;
    registerCreatedSession();

    if (typeof openForm === "number") {
      setTicket(ticket.map((e, i) => (i == openForm ? form : e)));
    } else {
      setTicket([...ticket, form]);
    }
    setOpenForm(undefined);
    setIdx(undefined);
    setIsOpen(false);
  };

  const handleSelectSeat = (data?: string[]) => {
    setTicket(ticket.map((e, i) => (i == onSelectSeat ? { ...e, available_seat: data } : e)));
  };

  const handleSelectReservedSeat = (data?: string[]) => {
    setTicket(ticket.map((e, i) => (i == onSelectReservedSeat ? { ...e, reserved_seat: data } : e)));
  };

  const handleSeatClick = (seatnumber: string) => {
    if (onSelectReservedSeat !== undefined) {
      // Mode reservasi: cari tiket yang punya reserved_seat ini
      const ticketIdx = ticket.findIndex((t) => t.reserved_seat?.includes(seatnumber));
      if (ticketIdx !== -1) {
        setOnSelectReservedSeat(ticketIdx);
      }
      return;
    }
    // Mode seat biasa
    const ticketIdx = ticket.findIndex((t) => t.available_seat?.includes(seatnumber));
    if (ticketIdx !== -1) {
      setOnSelectSeat(ticketIdx);
    } else {
      const firstSeated = ticket.findIndex((t) => t.ticket_category === "Seated");
      if (firstSeated !== -1) {
        setOnSelectSeat(firstSeated);
      }
    }
  };

  const handleDeleteTicket = (index: number) => {
    const ticketToDelete = ticket[index];
    modals.openConfirmModal({
      title: "Hapus Tiket",
      children: "Apakah kamu yakin ingin menghapus tiket ini?",
      labels: { confirm: "Hapus", cancel: "Batal" },
      centered: true,
      confirmProps: { color: "red" },
      onConfirm: async () => {
        if (eventId && ticketToDelete.id) {
          await fetch({
            url: `event-ticket/${ticketToDelete.id}`,
            method: "DELETE",
            success: () => {
              setTicket(ticket.filter((_, i) => i !== index));
              setOpenForm(undefined);
              notifications.show({
                message: "Berhasil Hapus Tiket",
                color: "green",
              });
            },
            error: (err: any) => {
              notifications.show({
                message: err?.response?.data?.message || "Gagal Hapus Tiket",
                color: "red",
              });
            },
          });
        } else {
          setTicket(ticket.filter((e, i) => i != index));
          setOpenForm(undefined);
        }
      },
    });
  };

  const unavailSeat = useMemo(() => {
    const activeIdx = onSelectSeat ?? onSelectReservedSeat;
    if (activeIdx === undefined) return [];

    if (onSelectSeat !== undefined) {
      // Mode Pilih Seat: unavailable = reserved_seat semua tiket + available_seat tiket lain
      const allReserved = ticket
        .map((e) => e.reserved_seat)
        .reduce<string[]>((c, n) => [...c, ...(n ?? [])], []);
      const otherAvailable = ticket
        .map((e, i) => i !== activeIdx ? (e.available_seat ?? []) : [])
        .reduce<string[]>((c, n) => [...c, ...n], []);
      return [...allReserved, ...otherAvailable]
        .filter((e) => !ticket[activeIdx].available_seat?.includes(e));
    }

    if (onSelectReservedSeat !== undefined) {
      // Mode Pilih Reservasi: unavailable = available_seat SEMUA tiket + reserved_seat tiket lain
      const allAvailable = ticket
        .map((e) => e.available_seat)
        .reduce<string[]>((c, n) => [...c, ...(n ?? [])], []);
      const otherReserved = ticket
        .filter((_, i) => i !== activeIdx)
        .map((e) => e.reserved_seat)
        .reduce<string[]>((c, n) => [...c, ...(n ?? [])], []);
      return [...allAvailable, ...otherReserved]
        .filter((e) => !ticket[activeIdx].reserved_seat?.includes(e));
    }

    return [];
  }, [onSelectSeat, onSelectReservedSeat]);

  const allSeat = useMemo(() => {
    if (hoveredTicket === undefined) return [];

    const hoverField: keyof EventTicket = onSelectSeat !== undefined ? 'available_seat' : onSelectReservedSeat !== undefined ? 'reserved_seat' : 'available_seat';
    return (ticket[hoveredTicket][hoverField] as string[] | undefined) ?? [];
  }, [ticket, onSelectSeat, hoveredTicket]);

  const soldSeats = useMemo(() => {
    return ticket.reduce<string[]>((acc, t) => [...acc, ...(t.taken_seat ?? [])], []);
  }, [ticket]);

  useEffect(() => {
    console.log("FORM", form);
  }, [form]);

  const filteredTickets = useMemo(() => {
    if (!Array.isArray(ticket)) return [];
    if (!ticketSearch) return ticket;
    const lower = ticketSearch.toLowerCase().trim();
    return ticket.filter((t) => {
      return (
        t.name?.toLowerCase().includes(lower) ||
        t.ticket_type?.toLowerCase().includes(lower) ||
        t.ticket_category?.toLowerCase().includes(lower)
      );
    });
  }, [ticket, ticketSearch]);

  const seatmapRef = useRef<any>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (seatmapRef.current) {
      setDownloading(true);
      await seatmapRef.current.download();
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <ModalM
        title={
          <HoverCard>
            <HoverCard.Target>
              <Text component="span">Kelola Tiket</Text>
            </HoverCard.Target>
            {/* <HoverCard.Dropdown maw={400}>
              {ticket.map((e, i) => (
                <Text size="xs" key={i}>
                  {JSON.stringify(e).replaceAll(',', ', ')}
                </Text>
              ))}
            </HoverCard.Dropdown> */}
          </HoverCard>
        }
        opened={isOpen}
        centered
        onClose={() => {
          setIdx(undefined);
          setIsOpen(false);
        }}
        size={openSeatMap ? "xl" : undefined}
        fullScreen={openSeatMap}
        className="text-dark"
      >
        {/* {JSON.stringify(errors)} */}
        <Stack gap={10} h={addSeatMap ? "calc(100vh - 100px)" : "calc(100vh - 160px)"} pb={10}>
          <Flex gap={20} h="100%">
            <Card p={10} display={openForm === undefined && ticket.length > 0 && !isFullscreenSeatmap ? undefined : "none"} className={`w-full h-full ${openSeatMap ? "max-w-[370px]" : ""}`}>
              <Stack gap={15} h="100%">
                <TextInput leftSection={<Icon icon="uiw:search" />} placeholder="Cari Tiket" value={ticketSearch} onChange={(e) => setTicketSearch(e.currentTarget.value)} />

                <Stack gap={10} className={`overflow-y-auto h-full `}>
                  {filteredTickets.map((e, i) => (
                    <UnstyledButton key={i} onClick={(evt) => {
                      // Jangan trigger Pilih Seat kalau klik di button aksi (Pilih Seat / Pilih Reservasi)
                      if ((evt.target as HTMLElement).closest('button')) return;
                      if (e.ticket_category == "Seated" && addSeatMap && onSelectReservedSeat === undefined) {
                        setOnSelectSeat(i);
                      }
                    }}>
                      <Box onMouseEnter={() => setHoveredTicket(i)} onMouseLeave={() => setHoveredTicket(undefined)} className={`${onSelectSeat == i ? "!border !border-primary-base rounded-lg" : ""}`}>
                        <TicketContainer
                          key={i}
                          type={e.ticket_type}
                          category={e.ticket_category}
                          price={e.price}
                          ticketDate={e.ticket_date}
                          ticketEnd={e.ticket_end}
                          description={e.description}
                          name={e.name}
                          qty={e.qty}
                          sold={e.ticket_sold ?? e.sold_qty ?? 0}
                          isAdmin={isAdmin}
                          onEdit={() => {
                            setIdx(e?.id);
                            setOpenForm(i);
                          }}
                          onDelete={() => handleDeleteTicket(i)}
                          onSelectSeatButton={e.ticket_category == "Seated" && onSelectSeat === undefined && onSelectReservedSeat === undefined && addSeatMap ? () => setOnSelectSeat(i) : undefined}
                          onSelectReservedButton={e.ticket_category == "Seated" && onSelectSeat === undefined && onSelectReservedSeat === undefined && addSeatMap ? () => setOnSelectReservedSeat(i) : undefined}
                          seatColor={e.seat_color}
                          onSelectSeatColor={onSelectSeat == i ? (e) => setTicket(ticket?.map((z, _i) => (i == _i ? { ...z, seat_color: e } : z))) : undefined}
                          isSoldout={e.is_soldout}
                          isFinish={e.is_finish}
                          isReady={e.is_ready}
                          isFullbook={e.is_fullbook}
                        />
                      </Box>
                    </UnstyledButton>
                  ))}
                </Stack>

                <Button variant="light" size="md" onClick={() => setOpenForm(null)} rightSection={<Icon icon="uiw:plus" />} className={`shrink-0`}>
                  Tambah Tiket
                </Button>

                <Guide text="Buat Seatmap untuk mengatur posisi seat" guidekey="guide-create-seatmap" order={0} opened={openForm === undefined && ticket.length > 0 && !addSeatMap}>
                  <Button
                    w="100%"
                    display={addSeatMap ? "none" : undefined}
                    variant="outline"
                    size="md"
                    onClick={() => setAddSeatMap(true)}
                    className={`shrink-0`}
                    disabled={!hasSeatmapPermission}
                  >
                    Buat Seatmap
                  </Button>
                </Guide>
                <Button
                  w="100%"
                  variant="light"
                  size="md"
                  onClick={() => {
                    setIdx(undefined);
                    setIsOpen(false);
                  }}
                  className={`shrink-0`}
                >
                  Tutup
                </Button>
              </Stack>
            </Card>

            <div className={`${openForm !== undefined || ticket.length == 0 ? (isFullscreenSeatmap ? "hiddem" : "flex") : "hidden"} h-full w-full ${openSeatMap ? "max-w-[370px]" : ""} overflow-auto flex-col gap-2 pb-4`}>
              <Flex display={ticket.length > 0 ? undefined : "none"}>
                <Button onClick={() => setOpenForm(undefined)} px={0} fw={400} leftSection={<Icon icon="uiw:left" />} variant="transparent" color="gray">
                  Kembali
                </Button>
              </Flex>

              {step === 0 && (
                <>
                  <RadioGroup
                    label={
                      <div className="flex justify-between items-center w-full">
                        <p className="m-0">
                          Kategori Tiket<span className="text-danger"> *</span>
                        </p>
                        {!hasSeatmapPermission && (
                          <Text size="10px" color="red" fw={500} className="italic">
                            * Fitur seatmap silahkan menghubungi admin
                          </Text>
                        )}
                      </div>
                    }
                    className="gap-1 w-full"
                    size="md"
                    color="primary"
                    value={form.ticket_category}
                    onChange={(e) => setForm({ ticket_category: e.target.value == "Seated" ? "Seated" : "Festival" })}
                  >
                    <div className="grid grid-cols-2">
                      <Radio
                        classNames={{
                          base: "data-[selected=true]:bg-primary-light-200 data-[selected=true]:border data-[selected=true]:border-primary-dark data-[selected=true]:shadow-md data-[selected=true]:rounded-md pr-6 border-2 border-primary-light-200 max-w-full rounded-lg ml-0.5 mr-3 my-1",
                        }}
                        value="Festival"
                      >
                        Festival
                      </Radio>
                      <Radio
                        classNames={{
                          base: `${!hasSeatmapPermission ? 'opacity-50 cursor-not-allowed' : ''} data-[selected=true]:bg-primary-light-200 data-[selected=true]:border data-[selected=true]:border-primary-dark data-[selected=true]:shadow-md data-[selected=true]:rounded-md pr-6 border-2 border-primary-light-200 max-w-full rounded-lg ml-0.5 mr-3 my-1`,
                        }}
                        value="Seated"
                        isDisabled={!hasSeatmapPermission}
                      >
                        Seat
                      </Radio>
                    </div>
                  </RadioGroup>

                  <RadioGroup
                    label={
                      <p className="">
                        Jenis Tiket<span className="text-danger"> *</span>
                      </p>
                    }
                    className="gap-1 w-full"
                    size="md"
                    color="primary"
                    value={form.ticket_type}
                    onChange={(e: any) => setForm({ ...form, ticket_type: e.target.value })}
                  >
                    <div className="grid grid-cols-2">
                      <Radio
                        classNames={{
                          base: `data-[selected=true]:bg-primary-light-200 data-[selected=true]:border data-[selected=true]:border-primary-dark data-[selected=true]:shadow-md data-[selected=true]:rounded-md pr-6 border-2 border-primary-light-200 max-w-full rounded-lg ml-0.5 mr-3 my-1
                              ${errors["ticket_type"] ? "!border-red-400 !border-1" : ""}`,
                        }}
                        value="Berbayar"
                      >
                        Berbayar
                      </Radio>
                      <Radio
                        classNames={{
                          base: `data-[selected=true]:bg-primary-light-200 data-[selected=true]:border data-[selected=true]:border-primary-dark data-[selected=true]:shadow-md data-[selected=true]:rounded-md pr-6 border-2 border-primary-light-200 max-w-full rounded-lg ml-0.5 mr-3 my-1
                              ${errors["ticket_type"] ? "!border-red-400 !border-1" : ""}`,
                        }}
                        value="Gratis"
                      >
                        Gratis
                      </Radio>
                    </div>
                  </RadioGroup>

                  {/* <Switch 
                    label="Seated"
                    mt={10}
                    mb={15}
                    checked={openSeatMap}
                    onChange={e => setForm({ ...form, ticket_category: e.target.checked ? "Seated" : "Festival"  })}
                  /> */}

                  {sessions !== undefined && (
                    <div className="grid grid-cols-1 gap-2 my-2">
                      <div className="p-3 border border-blue-200 bg-blue-50/30 rounded-lg">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <Icon icon="mdi:calendar-clock" className="text-blue-600" width={20} />
                            <span className="font-semibold text-sm text-blue-900">Sesi Tiket</span>
                          </div>
                          <Switch
                            checked={isSessionTicketActive}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setForm({ ...form, is_session_ticket: 1 });
                              } else {
                                setForm({ ...form, is_session_ticket: 0, session_name: undefined, session_date: undefined, start_time: undefined, end_time: undefined });
                              }
                            }}
                          />
                        </div>
                        <Text size="xs" c="dimmed">
                          Aktifkan bila tiket ini termasuk ke dalam sebuah sesi. Sesi baru yang dibuat di sini juga akan muncul di tab Sesi.
                        </Text>
                        {isSessionTicketActive && (
                          <div className="grid grid-cols-1 gap-3 mt-3">
                            {sessions.length > 0 && (
                              <div className="flex gap-2">
                                <Button
                                  size="xs"
                                  variant={effectiveSessionMode === 'select' ? 'filled' : 'light'}
                                  onClick={() => setSessionMode('select')}
                                >
                                  Pilih Sesi Sebelumnya
                                </Button>
                                <Button
                                  size="xs"
                                  variant={effectiveSessionMode === 'new' ? 'filled' : 'light'}
                                  onClick={() => setSessionMode('new')}
                                >
                                  Buat Sesi Baru
                                </Button>
                              </div>
                            )}
                            {effectiveSessionMode === 'select' && sessions.length > 0 ? (
                              <div>
                                <label className="text-sm font-medium">Pilih Sesi</label>
                                <select
                                  className="w-full border-2 border-blue-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-400 mt-1"
                                  value={sessions.findIndex((s: any) => s.session_name === form.session_name)}
                                  onChange={(e) => {
                                    const selected = sessions[Number(e.target.value)];
                                    if (selected) {
                                      setForm({
                                        ...form,
                                        is_session_ticket: 1,
                                        session_name: selected.session_name,
                                        session_date: selected.session_date,
                                        start_time: selected.start_time,
                                        end_time: selected.end_time,
                                      });
                                    }
                                  }}
                                >
                                  <option value={-1} disabled>
                                    Pilih Sesi...
                                  </option>
                                  {sessions.map((ses: any, idx: number) => (
                                    <option key={idx} value={idx}>
                                      {ses.session_name} - {ses.session_date} ({ses.start_time} - {ses.end_time})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <>
                                <InputField
                                  type="text"
                                  label="Nama Sesi"
                                  placeholder="Contoh: Sesi 1, Sesi Pagi, dll"
                                  fullWidth
                                  value={form.session_name || ""}
                                  onChange={(e: any) => setForm({ ...form, session_name: e.target.value })}
                                />
                                <InputField
                                  type="date"
                                  label="Tanggal Sesi"
                                  fullWidth
                                  minDateVal={startDate ? startDate : undefined}
                                  maxDateVal={endDate ? endDate : undefined}
                                  value={form.session_date && form.session_date}
                                  onChange={(e: any) => e && setForm({ ...form, session_date: e.toString() })}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <InputField
                                    type="time"
                                    label="Waktu Mulai"
                                    fullWidth
                                    value={form.start_time && form.start_time}
                                    onChange={(e: any) => e && setForm({ ...form, start_time: e.toString() })}
                                  />
                                  <InputField
                                    type="time"
                                    label="Waktu Selesai"
                                    fullWidth
                                    value={form.end_time && form.end_time}
                                    onChange={(e: any) => e && setForm({ ...form, end_time: e.toString() })}
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <InputField error={Boolean(errors["name"])} type="text" label="Nama Tiket" placeholder="Nama Tiket" required fullWidth value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} />

                  <div className="grid grid-cols-1 my-2">
                    <InputField
                      error={Boolean(errors["event_schedule_date"])}
                      type="date"
                      label="Tgl Event"
                      required
                      value={form.event_schedule_date && form.event_schedule_date}
                      minDateVal={startDate ? startDate : undefined}
                      maxDateVal={endDate ? endDate : undefined}
                      onChange={(e: any) => {
                        e && setForm({ ...form, event_schedule_date: e.toString() });
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 my-2">
                    <InputField
                      error={Boolean(errors["ticket_date"])}
                      type="date"
                      label="Tgl Mulai Penjualan"
                      required
                      maxDateVal={endDate ? endDate : undefined}
                      value={form.ticket_date && form.ticket_date}
                      onChange={(e: any) => e && setForm({ ...form, ticket_date: e.toString() })}
                    />
                    <InputField
                      error={Boolean(errors["ticket_end"])}
                      type="date"
                      label="Tgl Berakhir Penjualan"
                      required
                      value={form.ticket_end && form.ticket_end}
                      minDateVal={form.ticket_date ? form.ticket_date : undefined}
                      maxDateVal={endDate ? endDate : undefined}
                      onChange={(e: any) => e && setForm({ ...form, ticket_end: e.toString() })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 my-2">
                    <InputField
                      error={Boolean(errors["starting_time"])}
                      type="time"
                      label="Jam Mulai Penjualan"
                      required
                      value={form.starting_time && form.starting_time}
                      onChange={(e: any) => e && setForm({ ...form, starting_time: e.toString() })}
                    />
                    <InputField
                      error={Boolean(errors["ending_time"])}
                      type="time"
                      label="Jam Berakhir Penjualan"
                      required
                      value={form.ending_time && form.ending_time}
                      onChange={(e: any) => e && setForm({ ...form, ending_time: e.toString() })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 my-2">
                    <InputField
                      className={`${form.ticket_type == "Gratis" ? "hidden" : ""}`}
                      error={Boolean(errors["price"])}
                      type="text"
                      label="Harga Tiket"
                      required
                      disabled={form.ticket_type === "Gratis"}
                      fullWidth
                      value={formatPrice(form.price)}
                      onChange={(e: any) => setForm({ ...form, price: parsePrice(e.target.value) })}
                      placeholder="Masukan Harga"
                    />
                    <InputField
                      className={`${form.ticket_category == "Seated" ? "hidden" : ""}`}
                      error={Boolean(errors["qty"])}
                      type="num"
                      label="Jumlah Tiket"
                      required
                      fullWidth
                      value={form.qty > 0 && form.qty}
                      onChange={(e: any) => setForm({ ...form, qty: e.target.value })}
                      placeholder="Masukan Jumlah"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 my-2">
                    <div className="p-3 border border-light-grey rounded-lg">
                      <Checkbox
                        label={<span className="font-small text-sm text-grey">Promo</span>}
                        checked={Number(form.is_promo) === 1}
                        onChange={(event) => setForm({ ...form, is_promo: event.currentTarget.checked ? 1 : 0 })}
                      />
                      {Number(form.is_promo) === 1 && (
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <InputField
                            type="text"
                            label="Nama Promo"
                            placeholder="Nama Promo"
                            fullWidth
                            value={form.promo_title || ""}
                            onChange={(e: any) => setForm({ ...form, promo_title: e.target.value })}
                          />
                          <InputField
                            type="text"
                            label="Harga Promo"
                            placeholder="Harga Promo"
                            fullWidth
                            value={formatPrice(form.promo_price || 0)}
                            onChange={(e: any) => setForm({ ...form, promo_price: parsePrice(e.target.value) })}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 my-2">
                    <div className="p-3 border border-light-grey rounded-lg">
                      <Checkbox
                        label={<span className="font-small text-sm text-grey">Bundling</span>}
                        checked={Number(form.is_bundling) === 1}
                        onChange={(event) => setForm({ ...form, is_bundling: event.currentTarget.checked ? 1 : 0 })}
                      />
                      {Number(form.is_bundling) === 1 && (
                        <div className="mt-3">
                          <p className="mb-1 text-grey text-sm">
                            Jumlah Tiket Bundling<span className="text-danger"> *</span>
                          </p>
                          <select
                            className="w-full border border-primary-light-200 shadow-sm focus:outline-primary-disabled rounded-lg px-3 py-2 text-sm bg-white"
                            value={form.bundling_qty || ""}
                            onChange={(e: any) => setForm({ ...form, bundling_qty: Number(e.target.value) })}
                          >
                            <option value="" disabled>Pilih Jumlah Tiket</option>
                            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                              <option key={num} value={num}>{num} Tiket</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 my-2">
                    <div className="p-3 border border-light-grey rounded-lg">
                      <Checkbox
                        label={<span className="font-small text-sm text-grey">On The Spot</span>}
                        checked={Number(form.is_ots) === 1}
                        onChange={(event) => setForm({ ...form, is_ots: event.currentTarget.checked ? 1 : 0 })}
                      />
                    </div>
                    <div className="p-3 border border-light-grey rounded-lg">
                      <Checkbox
                        label={<span className="font-small text-sm text-grey">Show</span>}
                        checked={Number(form.is_show) === 1}
                        onChange={(event) => setForm({ ...form, is_show: event.currentTarget.checked ? 1 : 0 })}
                      />
                    </div>
                  </div>

                  {isAdmin && (
                    <>
                      <div className="grid grid-cols-1 gap-2 my-2">
                        <div className="p-3 border border-light-grey rounded-lg">
                          <Checkbox
                            label={<span className="font-small text-sm text-grey">Sold Out</span>}
                            checked={Number(form.is_soldout) === 1}
                            onChange={(event) => setForm({ ...form, is_soldout: event.currentTarget.checked ? 1 : 0 })}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 my-2">
                        <div className="p-3 border border-light-grey rounded-lg">
                          <Checkbox
                            label={<span className="font-small text-sm text-grey">Finish</span>}
                            checked={Number(form.is_finish) === 1}
                            onChange={(event) => setForm({ ...form, is_finish: event.currentTarget.checked ? 1 : 0 })}
                          />
                        </div>
                        <div className="p-3 border border-light-grey rounded-lg">
                          <Checkbox
                            label={<span className="font-small text-sm text-grey">Ready</span>}
                            checked={Number(form.is_ready) === 1}
                            onChange={(event) => setForm({ ...form, is_ready: event.currentTarget.checked ? 1 : 0 })}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-2 my-2">
                        <div className="p-3 border border-light-grey rounded-lg">
                          <Checkbox
                            label={<span className="font-small text-sm text-grey">Fullbook</span>}
                            checked={Number(form.is_fullbook) === 1}
                            onChange={(event) => setForm({ ...form, is_fullbook: event.currentTarget.checked ? 1 : 0 })}
                          />
                        </div>
                      </div>
                    </>
                  )}
                  <InputField
                    error={Boolean(errors["description"])}
                    type="textarea"
                    label="Deskripsi"
                    placeholder="Deskripsi Tiket"
                    fullWidth
                    value={form.description}
                    onChange={(e: any) => setForm({ ...form, description: e.target.value })}
                  />
                </>
              )}
              {/* {step === 1 && (
                <div className='flex flex-col gap-3'>
                  <div className='grid grid-cols-2 gap-5'>
                    <InputField type='date' label='Tanggal Mulai' required />
                    <InputField type='time' label='Jam Mulai' required />
                  </div>
                  <div className='grid grid-cols-2 gap-5'>
                    <InputField type='date' label='Tanggal Berakhir' required />
                    <InputField type='time' label='Jam Berakhir' required />
                  </div>
                </div>
              )} */}

              <Flex justify="end" py={10} className={`sticky bottom-[-15px] bg-white`}>
                <button
                  className="w-[200px] ml-auto text-white bg-primary-dark rounded-full py-2 flex items-center justify-center gap-2"
                  onClick={() => {
                    handleSaveTicket();
                    // step === 0 ? submitTicket() : setStep(1);
                  }}
                >
                  <FontAwesomeIcon icon={openForm === null ? faPlus : faSave} />
                  {openForm === null ? "Tambah Tiket" : "Simpan Tiket"}
                </button>
              </Flex>
            </div>

            <Box className={`flex-grow`} display={openSeatMap ? undefined : "none"}>
              <Seatmap
                ref={seatmapRef}
                editable={hasSeatmapPermission}
                fullscreenState={[isFullscreenSeatmap, setIsFullscreenSeatmap]}
                unavailSeat={unavailSeat}
                selected={
                  onSelectSeat !== undefined
                    ? ticket[onSelectSeat].available_seat
                    : onSelectReservedSeat !== undefined
                      ? ticket[onSelectReservedSeat].reserved_seat
                      : ticket.map((e) => e.available_seat ?? []).reduce<string[]>((c, n) => [...c, ...n], [])
                }
                onSelect={onSelectSeat !== undefined ? handleSelectSeat : onSelectReservedSeat !== undefined ? handleSelectReservedSeat : handleSelectSeat}
                onSelectAll={onSelectSeat !== undefined ? handleSelectSeat : onSelectReservedSeat !== undefined ? handleSelectReservedSeat : handleSelectSeat}
                onEdit={onSelectSeat !== undefined || onSelectReservedSeat !== undefined}
                onFinishSelectSeat={
                  onSelectSeat !== undefined
                    ? () => setOnSelectSeat(undefined)
                    : onSelectReservedSeat !== undefined
                      ? () => setOnSelectReservedSeat(undefined)
                      : undefined
                }
                onSeatClick={handleSeatClick}
                soldSeat={soldSeats}
                hoveredSeat={allSeat}
                reservedSeat={ticket.map((e) => e.reserved_seat ?? []).reduce<string[]>((c, n) => [...c, ...n], [])}
              />
            </Box>
          </Flex>

          <Flex gap={15} display={ticket.length > 0 && addSeatMap ? undefined : "none"} ml="auto">
            <Button
              className={`shrink-0 h-fit`}
              w="fit-content"
              size="md"
              variant="outline"
              leftSection={<Icon icon="uiw:download" />}
              onClick={handleDownload}
              loading={downloading}
            >
              Download Seatmap
            </Button>
            <Button
              className={`shrink-0 h-fit`}
              w="fit-content"
              size="md"
              onClick={() => {
                setIdx(undefined);
                setIsOpen(false);
              }}
              leftSection={<FontAwesomeIcon icon={faSave} />}
              display={ticket.length > 0 && addSeatMap ? undefined : "none"}
            >
              Simpan Tiket
            </Button>
          </Flex>
        </Stack>
      </ModalM>
    </div>
  );
}
