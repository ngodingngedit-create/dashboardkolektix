import { useState, useEffect, SetStateAction, Dispatch } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { UserProps } from "@/utils/globalInterface";
import imagePlus from "../../../../assets/icon/image-plus.png";
import { faCalendar, faClock } from "@fortawesome/free-regular-svg-icons";
import { Alert, LoadingOverlay, TagsInput, Paper, Grid as MantineGrid } from "@mantine/core";
import { Tabs, Tab, Checkbox, Switch, Select, SelectItem, Spinner } from "@nextui-org/react";
import { faLocationDot, faExclamation, faExclamationCircle, faSave, faFileAlt, faArrowLeft, faGear } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import InputField from "@/components/Input";
import InputEditor from "@/components/Input/InputEditor";
import TicketContainer from "@/components/TicketContainer";
import { faPlus } from "@fortawesome/free-solid-svg-icons/faPlus";
import ModalDate from "@/components/EventCreator/Modal/ModalDate";
import ModalTime from "@/components/EventCreator/Modal/ModalTime";
import ModalTicket from "@/components/EventCreator/Modal/ModalTicket";
import { FormEvent, EventTicket, SeatmapData } from "@/utils/formInterface";
import ModalLocation from "@/components/EventCreator/Modal/ModalLocation";
import ModalCreateTicket from "@/components/EventCreator/Modal/ModalCreateTicket";
import { Get, Post } from "@/utils/REST";
import { formatDate } from "@/utils/useFormattedDate";
import { toast } from "react-toastify";
import Button from "@/components/Button";
import { formatPrice, parsePrice } from "@/utils/useFormattedPrice";
import React from "react";
import { useRef } from "react";
import { useListState, UseListStateHandlers } from "@mantine/hooks";
import Seatmap, { defaultSeatmapData } from "@/components/Seatmap";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Modal as ModalM } from "@mantine/core";
import { Context } from "@/pages/dashboard/create-event";
import { useTranslation } from "react-i18next";

const option = Array.from({ length: 10 }, (_, i) => ({ key: i + 1, label: `${i + 1} Tiket` }));

interface ErrorResponse {
  name?: string[];
  tag?: string[];
  start_date?: string[];
  end_date?: string[];
  start_time?: string[];
  end_time?: string[];
  zone_time?: string[];
  organization_method?: string[];
  location_name?: string[];
  location_city?: string[];
  location_address?: string[];
  location_map?: string[];
  description?: string[];
  term_condition?: string[];
  creator_id?: string[];
}


const CreateEventAdmin = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [ticket, setTicket] = useState<EventTicket[]>([]);
  const [form, setForm] = useState<any>({
    creator_id: 0,
    name: "",
    image: "",
    event_format_id: 1,
    event_topic_id: 1,
    tag: "",
    event_type_id: 1,
    start_date: null,
    end_date: null,
    start_time: "",
    end_time: "",
    zone_time: "WIB",
    organization_method: "Offline",
    location_name: "",
    location_city: "",
    location_address: "",
    location_map: "",
    longitude: "",
    latitude: "",
    is_name: true,
    is_phone_number: true,
    is_birthdate: false,
    is_email: true,
    is_noidentity: true,
    is_gender: false,
    max_buy_ticket: 1,
    one_email_ticket: false,
    one_id_one_ticket: false,
    description: "",
    term_condition: "",
    save_as_draft: false,
    is_promo: 0,
    is_bundling: 0,
    is_assistant: false,
    is_profession: false,
    is_company: false,
    tickets: [],
    // Admin specific
    slug: "",
    event_status_id: 3,
    payment_method_id: 4,
    payment_method_custom: "QRIS,BCA,BNI,BRI,MANDIRI",
    max_use_voucher: 2,
    admin_fee: 2000,
    admin_fee_plus: "1000",
    starting_price: 1000,
    is_insurance: 0,
    insurance_required: 0,
    insurance_amount: null,
    // Session
    is_session: 0,
  });

  const defaultTicket: EventTicket = {
    ticket_type: "Berbayar",
    ticket_category_id: 1,
    ticket_category: "Festival",
    name: "",
    ticket_date: null,
    ticket_end: null,
    event_schedule_date: null,
    qty: 0,
    price: 0,
    description: "",
    is_promo: 0,
    promo_title: "",
    promo_price: 0,
    is_bundling: 0,
    bundling_qty: 0,
    is_soldout: 0,
    is_finish: 0,
    is_ready: 0,
    is_fullbook: 0,
  };

  const [error, setError] = useState<ErrorResponse>({});
  const [image, setImage] = useState<string | null>(null);
  const [editTicket, setEditTicket] = useState<EventTicket>(defaultTicket);
  const [idxTicket, setIdxTicket] = useState<number>();
  const [showDate, setShowDate] = useState<boolean>(false);
  const [showTime, setShowTime] = useState<boolean>(false);
  const [showTicket, setShowTicket] = useState<boolean>(false);
  const [showLocation, setShowLocation] = useState<boolean>(false);
  const [addTicket, showAddTicket] = useState<boolean>(false);
  const [tagSuggestion, setTagSuggestion] = useState<string[]>();
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(false);
  const [tab, setTab] = useState<string>("info");
  const [creators, setCreators] = useState<any[]>([]);
  const [seatmapData, setSeatmapData] = useListState<SeatmapData>(defaultSeatmapData);

  // Sessions state
  const [sessions, setSessions] = useState<any[]>([]);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [editSessionData, setEditSessionData] = useState<any>({
    session_name: "",
    session_date: "",
    start_time: "",
    end_time: "",
    inventories: [],
  });
  const [editSessionIdx, setEditSessionIdx] = useState<number | undefined>(undefined);
  const [sessionError, setSessionError] = useState("");

  // Session ticket management
  const [activeSessionIdx, setActiveSessionIdx] = useState<number | undefined>(undefined);
  const [showSessionTicketModal, setShowSessionTicketModal] = useState(false);
  const [sessionEditIdx, setSessionEditIdx] = useState<number | undefined>(undefined);
  const [sessionEditData, setSessionEditData] = useState<EventTicket>({ ...defaultTicket, seat_color: "#194e9e" });

  // Seatmap for sessions
  const [showSessionSeatmap, setShowSessionSeatmap] = useState(false);
  const [isFullscreenSessionSeatmap, setIsFullscreenSessionSeatmap] = useState(false);
  const sessionSeatmapRef = useRef<any>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoadingInitial(true);
    try {
      const [tagsRes, creatorsRes] = await Promise.all([
        Get("category", {}),
        Get("creator", {})
      ]);
      setTagSuggestion((tagsRes as any).data.map((e: any) => e.name));
      
      let creatorsData = [];
      if (Array.isArray((creatorsRes as any).data)) creatorsData = (creatorsRes as any).data;
      else if ((creatorsRes as any).data && Array.isArray((creatorsRes as any).data.data)) creatorsData = (creatorsRes as any).data.data;
      setCreators(creatorsData);
    } catch (error) {
      console.error("Failed to fetch initial data", error);
    } finally {
      setLoadingInitial(false);
    }
  };

  const submitEvent = () => {
    setLoading(true);
    const payload = {
      ...form,
      is_name: form.is_name ? 1 : 0,
      is_phone_number: form.is_phone_number ? 1 : 0,
      is_birthdate: form.is_birthdate ? 1 : 0,
      is_email: form.is_email ? 1 : 0,
      is_noidentity: form.is_noidentity ? 1 : 0,
      is_gender: form.is_gender ? 1 : 0,
      is_assistant: form.is_assistant ? 1 : 0,
      is_profession: form.is_profession ? 1 : 0,
      is_company: form.is_company ? 1 : 0,
      one_email_ticket: form.one_email_ticket ? "1" : "0",
      one_id_one_ticket: form.one_id_one_ticket ? "1" : "0",
      is_insurance: form.is_insurance ? 1 : 0,
      insurance_required: form.insurance_required ? 1 : 0,
      insurance_amount: form.insurance_amount,
      is_session: form.is_session ? 1 : 0,
      sessions: form.is_session ? sessions.map((ses) => ({
        ...ses,
        inventories: ses.inventories.map((inv: EventTicket) => ({
          ...inv,
          ticket_name: inv.name,
          ticket_type: inv.ticket_type,
          inventory_type: inv.ticket_category?.toUpperCase(),
          ticket_category: inv.ticket_category,
          available_seat_number: inv.available_seat?.join(","),
          seat_color: inv.seat_color ?? "#194e9e",
          ticket_description: inv.description,
        })),
      })) : [],
      tickets: ticket.map((e) => ({ ...e, available_seat_number: e.available_seat?.join(","), seat_color: e.seat_color ?? "#194e9e" })),
      payment_method_id: Number(form.payment_method_id || 4),
      seatmap: ticket.some((e) => e.ticket_category == "Seated") && seatmapData ? JSON.stringify(seatmapData) : null,
    };

    Post("event", payload)
      .then((res: any) => {
        toast.success(t("admin.event.create.toast.successCreate"));
        router.push("/dashboard/admin/event");
      })
      .catch((err) => {
        const errorObj = err?.response?.data?.errors || {};
        const errorMessage = err?.response?.data?.message || t("admin.event.create.toast.failed");
        toast.error(errorMessage);
        setError(errorObj);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setForm({ ...form, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const onEditTicket = (data: EventTicket, idx: number) => {
    setIdxTicket(idx);
    setEditTicket(data);
    showAddTicket(true);
  };

  const onAddTicket = () => {
    setEditTicket({ ...defaultTicket });
    setIdxTicket(undefined);
    showAddTicket(true);
  };

  const deleteTicket = (idx: number) => {
    let arr = [...ticket];
    arr.splice(idx, 1);
    setTicket(arr);
  };

  // Session handlers
  const openAddSession = () => {
    setEditSessionData({
      session_name: "",
      session_date: form.start_date || "",
      start_time: "",
      end_time: "",
      inventories: [],
    });
    setEditSessionIdx(undefined);
    setSessionError("");
    setShowSessionModal(true);
  };

  const openEditSession = (session: any, idx: number) => {
    setEditSessionData({ ...session });
    setEditSessionIdx(idx);
    setSessionError("");
    setShowSessionModal(true);
  };

  const saveSession = () => {
    if (!editSessionData.session_name.trim()) {
      setSessionError("Nama sesi wajib diisi");
      return;
    }
    if (!editSessionData.session_date) {
      setSessionError("Tanggal sesi wajib diisi");
      return;
    }
    if (!editSessionData.start_time || !editSessionData.end_time) {
      setSessionError("Waktu mulai dan selesai wajib diisi");
      return;
    }
    setSessionError("");

    if (editSessionIdx !== undefined) {
      const updated = [...sessions];
      updated[editSessionIdx] = { ...editSessionData, status: editSessionData.status ?? 1 };
      setSessions(updated);
    } else {
      setSessions([...sessions, { ...editSessionData, status: 1 }]);
    }
    setShowSessionModal(false);
  };

  // Sesi baru yang dibuat dari form tiket: masuk Daftar Sesi + aktifkan sesi event.
  const handleCreateSessionFromTicket = (session: { session_name: string; session_date?: string; start_time?: string; end_time?: string; is_active?: number; status?: number }) => {
    setForm((prev: any) => ({ ...prev, is_session: 1 }));
    setSessions((prev: any[]) => {
      const exists = prev.some(
        (s: any) =>
          s.session_name === session.session_name &&
          s.session_date === session.session_date &&
          s.start_time === session.start_time &&
          s.end_time === session.end_time
      );
      if (exists) return prev;
      return [...prev, { ...session, is_active: session.is_active ?? 1, status: session.status ?? 1, inventories: [] }];
    });
  };

  const deleteSession = (idx: number) => {
    const updated = sessions.filter((_: any, i: number) => i !== idx);
    setSessions(updated);
  };

  // Session ticket handlers
  const getSessionTickets = (sessionIdx: number): EventTicket[] => {
    return sessions[sessionIdx]?.inventories || [];
  };

  const setSessionTickets = (sessionIdx: number, tickets: EventTicket[]) => {
    const updated = [...sessions];
    updated[sessionIdx] = { ...updated[sessionIdx], inventories: tickets };
    setSessions(updated);
  };

  const openAddSessionTicket = (sessionIdx: number) => {
    setActiveSessionIdx(sessionIdx);
    setSessionEditData({ ...defaultTicket, seat_color: "#194e9e" });
    setSessionEditIdx(undefined);
    setShowSessionTicketModal(true);
  };

  const openEditSessionTicket = (sessionIdx: number, ticketIdx: number, ticket: EventTicket) => {
    setActiveSessionIdx(sessionIdx);
    setSessionEditData({ ...ticket });
    setSessionEditIdx(ticketIdx);
    setShowSessionTicketModal(true);
  };

  const deleteSessionTicket = (sessionIdx: number, ticketIdx: number) => {
    const tickets = getSessionTickets(sessionIdx);
    tickets.splice(ticketIdx, 1);
    setSessionTickets(sessionIdx, [...tickets]);
  };

  return (
    <>
      <LoadingOverlay visible={loadingInitial || loading} />
      <div className="text-dark min-h-screen max-w-full mx-auto pt-2 pb-32 border-primary-light-200 px-4 sm:px-6 md:px-8 lg:px-10">
        <div className="max-w-[1400px] mx-auto mb-6 text-center md:text-start flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold">{t("admin.event.create.tambah.event.baru.admin")}</h1>
            <p className="text-grey">{t("admin.event.create.lengkapi.form.dibawah.ini.untuk.membuat.event.baru.sebagai.admin")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 max-w-[1400px] mx-auto">
          <div className="md:pr-2 xl:pr-6">
            <label className="w-full border-2 border-primary-light-200 rounded-lg border-dashed bg-chat flex flex-col items-center justify-center h-72 gap-4 cursor-pointer">
              <input type="file" className="hidden" onChange={handleFile} accept="image/*" />
              {image ? (
                <Image src={image} alt={t("admin.event.create.image")} className="object-contain" width={0} height={0} style={{ width: "100%", height: "100%" }} />
              ) : (
                <>
                  <Image src={imagePlus} alt={t("admin.event.create.image.plus")} />
                  <h3 className="font-semibold text-medium text-center">{t("admin.event.create.unggah.gambar.poster.banner")}</h3>
                  <p className="text-grey text-center text-sm px-8">{t("admin.event.create.direkomendasikan.ukuran.724.x.340px")}</p>
                </>
              )}
            </label>

            <div className="mt-8">
              <Select
                label={t("admin.event.create.pilih.penyelenggara.creator")}
                placeholder={t("admin.event.create.cari.creator")}
                variant="bordered"
                radius="sm"
                className="mb-4"
                selectedKeys={form.creator_id ? [form.creator_id.toString()] : []}
                onChange={(e) => setForm({ ...form, creator_id: Number(e.target.value) })}
              >
                {creators.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>
                    {c.name || c.name_event_organizer || "Unknown"}
                  </SelectItem>
                ))}
              </Select>
              {error?.creator_id && <p className="text-danger text-xs mt-1">{error.creator_id[0]}</p>}

              <InputField type="text" placeholder={t("admin.event.create.nama.event")} fullWidth value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} />
              {error?.name && <p className="text-danger text-xs mt-1">{error.name[0]}</p>}
            </div>

            <div className="mb-8 mt-2 text-sm">
              <TagsInput
                multiple
                radius={8}
                placeholder={t("admin.event.create.tag.contoh.hiburan.musik.budaya")}
                data={tagSuggestion}
                value={!form.tag ? [] : form.tag.split(",")}
                onChange={(e) => setForm({ ...form, tag: e.join(",") })}
                error={error?.tag && error.tag[0]}
              />
            </div>

            <div className="w-full rounded-lg">
              <div className="w-full border-primary-light-200 text-grey text-sm py-2 px-2 flex items-center cursor-pointer" onClick={() => setShowDate(!showDate)}>
                <FontAwesomeIcon icon={faCalendar} size="lg" className="w-5 mr-2" />
                {form.start_date && form.end_date ? (
                  <p className="text-dark">{formatDate(form.start_date)} - {formatDate(form.end_date)}</p>
                ) : (
                  <p>{t("admin.event.create.atur.tanggal.event")}</p>
                )}
              </div>
              <div className="w-full border-y-2 border-primary-light-200 text-grey text-sm py-2 px-2 flex items-center cursor-pointer" onClick={() => setShowTime(!showTime)}>
                <FontAwesomeIcon icon={faClock} size="lg" className="w-5 mr-2" />
                {form.start_time && form.end_time ? (
                  <p className="text-dark">{form.start_time} - {form.end_time} {form.zone_time}</p>
                ) : (
                  <p>{t("admin.event.create.atur.waktu.event")}</p>
                )}
              </div>
              <div className="w-full border-primary-light-200 text-grey text-sm py-2 px-2 mb-3 flex items-center cursor-pointer" onClick={() => setShowLocation(!showLocation)}>
                <FontAwesomeIcon icon={faLocationDot} size="lg" className="w-5 mr-2" />
                {form.organization_method !== "" ? (
                  <p className="text-dark">{form.location_name || form.location_map || t("admin.create-shuttle.index.option.locationRegular")}</p>
                ) : (
                  <p>{t("admin.event.create.atur.alamat.event")}</p>
                )}
              </div>
            </div>
          </div>

          <div className="md:pl-2 xl:pl-6">
            <Tabs
              selectedKey={tab}
              onSelectionChange={(e) => setTab(e as string)}
              variant="solid"
              fullWidth
              classNames={{
                tabList: "pb-0 self-center font-semibold rounded-b-none bg-white",
                tab: "p-5",
                cursor: "rounded-b-none border-b-2 border-b-primary-base",
              }}
            >
              <Tab key="info" title={t("admin.event.create.info.tiket")}>
                <div className="border-2 border-primary-light-200 rounded-2xl my-5 mx-auto">
                  <div className="px-4 py-3 flex justify-between items-center">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.tiket")}</h3>
                    <div className="flex items-center gap-2 text-sm text-primary-dark cursor-pointer" onClick={onAddTicket}>
                      <button className="border-1.5 border-primary-dark rounded-full p-0.5 flex items-center justify-center">
                        <FontAwesomeIcon icon={faPlus} size="sm" />
                      </button>
                      <p>{t("admin.event.create.tambah.tiket")}</p>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col gap-[10px] max-h-[450px] overflow-y-auto custom-scrollbar">
                    {ticket.length === 0 ? (
                      <Alert icon={<Icon icon="uiw:information-o" />} color="gray" variant="light">{t("admin.event.create.belum.ada.tiket")}</Alert>
                    ) : (
                      ticket.map((el, index) => (
                        <TicketContainer
                          key={index}
                          type={el.ticket_type}
                          category={el.ticket_category}
                          price={el.price}
                          ticketDate={el.ticket_date}
                          ticketEnd={el.ticket_end}
                          description={el.description}
                          name={el.name}
                          qty={el.qty}
                          sold={el.ticket_sold ?? el.sold_qty ?? 0}
                          onEdit={() => onEditTicket(el, index)}
                          onDelete={() => deleteTicket(index)}
                          isSoldout={el.is_soldout}
                          isFinish={el.is_finish}
                          isReady={el.is_ready}
                          isFullbook={el.is_fullbook}
                          isAdmin={true}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div className="border-2 border-primary-light-200 rounded-2xl my-5 mx-auto">
                  <div className="px-4 py-3 flex justify-between items-center">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.formulir.data.pemesan")}</h3>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <Checkbox color="default" isSelected={form.is_name} classNames={{ label: "text-sm" }} onChange={(e: any) => setForm({ ...form, is_name: e.target.checked })}>
                        {t("admin.event.create.nama.lengkap")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_email} onChange={(e: any) => setForm({ ...form, is_email: e.target.checked })}>
                        {t("admin.event.create.email")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_phone_number} onChange={(e: any) => setForm({ ...form, is_phone_number: e.target.checked })}>
                        {t("admin.event.create.no.handphone")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_noidentity} onChange={(e: any) => setForm({ ...form, is_noidentity: e.target.checked })}>
                        {t("admin.event.create.no.ktp")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_birthdate} onChange={(e: any) => setForm({ ...form, is_birthdate: e.target.checked })}>
                        {t("admin.event.create.tanggal.lahir")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_gender} onChange={(e: any) => setForm({ ...form, is_gender: e.target.checked })}>
                        {t("admin.event.create.jenis.kelamin")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_assistant} onChange={(e: any) => setForm({ ...form, is_assistant: e.target.checked })}>
                        {t("admin.event.create.asisten")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_profession} onChange={(e: any) => setForm({ ...form, is_profession: e.target.checked })}>
                        {t("admin.event.create.profesi")}
                      </Checkbox>
                      <Checkbox classNames={{ label: "text-sm" }} color="default" isSelected={form.is_company} onChange={(e: any) => setForm({ ...form, is_company: e.target.checked })}>
                        {t("admin.event.create.perusahaan")}
                      </Checkbox>
                    </div>
                  </div>
                </div>

                <div className="border-2 border-primary-light-200 rounded-2xl my-5 mx-auto">
                  <div className="px-4 py-3 flex justify-between items-center">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.pengaturan.tiket")}</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between">
                        <div>
                          <p>{t("admin.event.create.jumlah.maks.tiket.dalam.1.transaksi")}</p>
                          <p className="text-grey text-xs">{t("admin.event.create.jumlah.maksimal.tiket.yang.dapat.dibeli.dalam.1.transaksi")}</p>
                        </div>
                        <Select
                          variant="underlined"
                          className="w-32 md:w-40 lg:w-24"
                          aria-label={t("admin.event.create.options")}
                          size="sm"
                          defaultSelectedKeys={form.max_buy_ticket ? [form.max_buy_ticket.toString()] : []}
                          onChange={(e: any) => setForm({ ...form, max_buy_ticket: Number(e.target.value) })}
                          selectedKeys={form.max_buy_ticket ? [form.max_buy_ticket.toString()] : []}
                          classNames={{
                            listbox: "text-dark max-h-40 overflow-auto",
                            popoverContent: "w-full sm:w-48 md:w-56 lg:w-64",
                          }}
                        >
                          {option.map((item) => (
                            <SelectItem key={item.key}>{item.label}</SelectItem>
                          ))}
                        </Select>
                      </div>
                      <div className="flex justify-between">
                        <div>
                          <p>{t("admin.event.create.1.akun.email.untuk.1.kali.transaksi")}</p>
                          <p className="text-grey text-xs">{t("admin.event.create.1.akun.email.hanya.dapat.melakukan.1.kali.transaksi.pembelian.tiket")}</p>
                        </div>
                        <div>
                          <Switch size="sm" isSelected={form.one_email_ticket} onChange={(e: any) => setForm({ ...form, one_email_ticket: e.target.checked })} />
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <div>
                          <p>{t("admin.event.create.1.tiket.untuk.1.data.pemesan")}</p>
                          <p className="text-grey text-xs">{t("admin.event.create.data.setiap.tiket.tidak.boleh.sama")}</p>
                        </div>
                        <div>
                          <Switch size="sm" isSelected={form.one_id_one_ticket} onChange={(e: any) => setForm({ ...form, one_id_one_ticket: e.target.checked })} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Tab>

              <Tab key="detail" title={t("admin.event.create.detail.event")}>
                <div className="border-2 border-primary-light-200 rounded-2xl my-5">
                  <div className="border-b-2 border-primary-light-200 px-4 py-3">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.deskripsi")}</h3>
                  </div>
                  <div className="p-5">
                    <InputEditor theme="snow" value={form.description} onChange={(v: any) => setForm({ ...form, description: v })} placeholder={t("admin.event.create.ketik.deskripsi")} />
                  </div>
                </div>
                <div className="border-2 border-primary-light-200 rounded-2xl my-5">
                  <div className="border-b-2 border-primary-light-200 px-4 py-3">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.syarat.ketentuan")}</h3>
                  </div>
                  <div className="p-5">
                    <InputEditor theme="snow" value={form.term_condition} onChange={(v: any) => setForm({ ...form, term_condition: v })} placeholder={t("admin.event.create.ketik.s.k")} />
                  </div>
                </div>
              </Tab>

              <Tab key="sesi" title={<div className="flex items-center gap-2"><Icon icon="mdi:calendar-clock" /> {t("admin.event.create.sesi")}</div>}>
                <div className="border-2 border-primary-light-200 rounded-2xl my-5 mx-auto">
                  <div className="border-b-2 border-primary-light-200 px-4 py-3 flex justify-between items-center">
                    <h3 className="text-medium font-semibold">{t("admin.event.create.pengaturan.sesi")}</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-primary-light-100">
                      <div>
                        <p className="font-medium">{t("admin.event.create.aktifkan.sesi")}</p>
                        <p className="text-grey text-xs">{t("admin.event.create.aktifkan.pembagian.sesi.untuk.event.ini")}</p>
                      </div>
                      <Switch
                        size="lg"
                        isSelected={form.is_session === 1}
                        onChange={(e: any) => setForm({ ...form, is_session: e.target.checked ? 1 : 0 })}
                      />
                    </div>

                    {form.is_session === 1 && (
                      <>
                        <div className="flex justify-between items-center mt-4 mb-3">
                          <p className="font-semibold text-sm">{t("admin.event.create.daftar.sesi")}</p>
                          <div className="flex items-center gap-2 text-sm text-primary-dark cursor-pointer" onClick={openAddSession}>
                            <button className="border-1.5 border-primary-dark rounded-full p-0.5 flex items-center justify-center">
                              <FontAwesomeIcon icon={faPlus} size="sm" />
                            </button>
                            <p>{t("admin.event.create.tambah.sesi")}</p>
                          </div>
                        </div>

                        {sessions.length === 0 ? (
                          <Alert icon={<Icon icon="uiw:information-o" />} color="gray" variant="light">{t("admin.event.create.belum.ada.sesi.tambah.sesi.untuk.event.ini")}</Alert>
                        ) : (
                          <div className="flex flex-col gap-3">
                            {sessions.map((ses, idx) => (
                              <div
                                key={idx}
                                className="border border-primary-light-200 rounded-xl p-4 bg-white hover:shadow-sm transition-shadow"
                              >
                                <div className="flex justify-between items-start">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <div className="w-2 h-2 rounded-full bg-primary-base"></div>
                                      <h4 className="font-semibold text-sm">{ses.session_name}</h4>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-grey ml-4">
                                      <div className="flex items-center gap-1">
                                        <Icon icon="mdi:calendar" width={14} />
                                        <span>{ses.session_date || "-"}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Icon icon="mdi:clock-start" width={14} />
                                        <span>{ses.start_time || "-"}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Icon icon="mdi:clock-end" width={14} />
                                        <span>{ses.end_time || "-"}</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => openEditSession(ses, idx)}
                                      className="p-1.5 rounded-lg hover:bg-primary-light-100 text-grey hover:text-primary-base transition-colors"
                                    >
                                      <Icon icon="mdi:pencil" width={16} />
                                    </button>
                                    <button
                                      onClick={() => deleteSession(idx)}
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-grey hover:text-red-500 transition-colors"
                                    >
                                      <Icon icon="mdi:trash-can-outline" width={16} />
                                    </button>
                                  </div>
                                </div>

                                {/* Session Inventories (Tickets) */}
                                <div className="border-t border-primary-light-100 mt-3 pt-3">
                                  <div className="flex justify-between items-center mb-2">
                                    <p className="text-xs font-semibold text-grey uppercase tracking-wider">{t("admin.event.create.inventory.tiket")}</p>
                                    <div
                                      className="flex items-center gap-1.5 text-xs text-primary-dark cursor-pointer"
                                      onClick={() => openAddSessionTicket(idx)}
                                    >
                                      <button className="border-1.5 border-primary-dark rounded-full p-0.5 flex items-center justify-center">
                                        <FontAwesomeIcon icon={faPlus} size="xs" />
                                      </button>
                                      <p>{t("admin.event.create.tambah.tiket")}</p>
                                    </div>
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    {(!ses.inventories || ses.inventories.length === 0) ? (
                                      <Alert icon={<Icon icon="uiw:information-o" />} color="gray" variant="light" classNames={{ root: "!p-3 !text-xs" }}>{t("admin.event.create.belum.ada.tiket.untuk.sesi.ini")}</Alert>
                                    ) : (
                                      ses.inventories.map((inv: EventTicket, invIdx: number) => (
                                        <TicketContainer
                                          key={invIdx}
                                          type={inv.ticket_type}
                                          category={inv.ticket_category}
                                          price={inv.price}
                                          ticketDate={inv.ticket_date}
                                          ticketEnd={inv.ticket_end}
                                          description={inv.description}
                                          name={inv.name}
                                          qty={inv.qty}
                                          sold={0}
                                          onEdit={() => openEditSessionTicket(idx, invIdx, inv)}
                                          onDelete={() => deleteSessionTicket(idx, invIdx)}
                                          isAdmin={true}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </Tab>

              <Tab key="admin" title={<div className="flex items-center gap-2"><FontAwesomeIcon icon={faGear} /> {t("admin.event.create.admin")}</div>}>
                <div className="border-2 border-primary-light-200 rounded-2xl my-5 p-5">
                  <MantineGrid>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <InputField label={t("admin.event.create.url.slug")} type="text" fullWidth value={form.slug} onChange={(e: any) => setForm({ ...form, slug: e.target.value })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <Select
                        label={t("admin.event.create.status.id.1.review.3.active")}
                        placeholder={t("admin.event.create.pilih.status")}
                        variant="bordered"
                        radius="sm"
                        classNames={{
                          trigger: "!shadow-none"
                        }}
                        selectedKeys={form.event_status_id ? [form.event_status_id.toString()] : []}
                        onChange={(e: any) => setForm({ ...form, event_status_id: Number(e.target.value) })}
                      >
                        <SelectItem key="1" value="1">{t("admin.event.create.1.review")}</SelectItem>
                        <SelectItem key="3" value="3">{t("admin.event.create.3.active")}</SelectItem>
                      </Select>
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <InputField label={t("admin.event.create.metode.pembayaran.custom")} type="text" fullWidth value={form.payment_method_custom} onChange={(e: any) => setForm({ ...form, payment_method_custom: e.target.value })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <Select
                        label="Payment Gateway"
                        placeholder="Pilih Payment Gateway"
                        variant="bordered"
                        radius="sm"
                        classNames={{
                          trigger: "!shadow-none"
                        }}
                        selectedKeys={form.payment_method_id ? [form.payment_method_id.toString()] : ["4"]}
                        onChange={(e: any) => setForm({ ...form, payment_method_id: Number(e.target.value) })}
                      >
                        <SelectItem key="4" value="4">Xendit (ID: 4 - Default)</SelectItem>
                        <SelectItem key="6" value="6">DANA (ID: 6)</SelectItem>
                        <SelectItem key="7" value="7">Faspay (ID: 7)</SelectItem>
                      </Select>
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <InputField label={t("admin.event.create.admin.fee")} type="text" fullWidth value={formatPrice(form.admin_fee)} onChange={(e: any) => setForm({ ...form, admin_fee: parsePrice(e.target.value) })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 6 }}>
                      <InputField label={t("admin.event.create.admin.fee.plus")} type="text" fullWidth value={form.admin_fee_plus} onChange={(e: any) => setForm({ ...form, admin_fee_plus: e.target.value })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 4 }}>
                      <InputField label={t("admin.event.create.ppn")} type="num" fullWidth value={form.ppn} onChange={(e: any) => setForm({ ...form, ppn: Number(e.target.value) })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 4 }}>
                      <InputField label={t("admin.event.create.starting.price")} type="text" fullWidth value={formatPrice(form.starting_price)} onChange={(e: any) => setForm({ ...form, starting_price: parsePrice(e.target.value) })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={{ base: 12, xs: 4 }}>
                      <InputField label={t("admin.event.create.maks.penggunaan.voucher")} type="num" fullWidth value={form.max_use_voucher} onChange={(e: any) => setForm({ ...form, max_use_voucher: Number(e.target.value) })} />
                    </MantineGrid.Col>
                    <MantineGrid.Col span={12}>
                      <div className="flex flex-col gap-4 p-4 border border-primary-light-200 rounded-lg bg-chat/50 mt-2">
                        <div className="flex items-center gap-4">
                          <Checkbox
                            isSelected={form.is_insurance === 1}
                            onChange={(e: any) => setForm({ ...form, is_insurance: e.target.checked ? 1 : 0, insurance_required: e.target.checked ? form.insurance_required : 0, insurance_amount: e.target.checked ? form.insurance_amount : null })}
                          >
                            {t("admin.event.create.aktifkan.asuransi")}
                          </Checkbox>
                          {form.is_insurance === 1 && (
                            <Checkbox
                              isSelected={form.insurance_required === 1}
                              onChange={(e: any) => setForm({ ...form, insurance_required: e.target.checked ? 1 : 0 })}
                            >
                              {t("admin.event.create.wajib.asuransi")}
                            </Checkbox>
                          )}
                        </div>
                        {form.is_insurance === 1 && (
                          <div className="max-w-xs">
                            <InputField
                              label={t("admin.event.create.biaya.asuransi")}
                              type="num"
                              fullWidth
                              placeholder={t("admin.event.create.masukan.biaya.asuransi")}
                              value={formatPrice(form.insurance_amount || 0)}
                              onChange={(e: any) => setForm({ ...form, insurance_amount: parsePrice(e.target.value) })}
                            />
                          </div>
                        )}
                      </div>
                    </MantineGrid.Col>
                  </MantineGrid>
                </div>
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>

      <div className="border-t border-primary-light-200 fixed bottom-0 left-0 md:left-[65px] right-0 bg-white shadow-lg z-40 p-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <p className="text-sm font-bold hidden md:block">{t("admin.event.create.mode.admin.konfigurasi.event.secara.penuh")}</p>
          <div className="flex gap-4 w-full md:w-auto">
            <Button className="flex-1 md:flex-none" onClick={() => router.back()} color="secondary" label={t("admin.event.create.batal")} />
            <Button className="flex-1 md:flex-none" onClick={submitEvent} color="primary" disabled={loading} startIcon={faSave} label={loading ? t("admin.create-shuttle.index.button.loading") : t("admin.create-shuttle.index.modal.registerEvent")} />
          </div>
        </div>
      </div>

      <ModalDate isOpen={showDate} setIsOpen={setShowDate} form={form} setForm={setForm} />
      <ModalTime isOpen={showTime} setIsOpen={setShowTime} form={form} setForm={setForm} />
      <ModalLocation isOpen={showLocation} setIsOpen={setShowLocation} form={form} setForm={setForm} />
      <Context.Provider value={{ seatmapData, setSeatmapData, ticket }}>
        <ModalCreateTicket
          isOpen={addTicket}
          setIsOpen={showAddTicket}
          ticket={ticket}
          setTicket={setTicket}
          data={editTicket}
          setIdx={setIdxTicket}
          idx={idxTicket}
          endDate={form.end_date}
          eventStartTime={form.start_time}
          eventEndTime={form.end_time}
          isAdmin={true}
          sessions={sessions}
          onCreateSession={handleCreateSessionFromTicket}
        />
      </Context.Provider>

      {/* Session Ticket Modal */}
      {showSessionTicketModal && activeSessionIdx !== undefined && (
        <Context.Provider value={{ seatmapData, setSeatmapData, ticket: getSessionTickets(activeSessionIdx) }}>
          <ModalCreateTicket
            isOpen={showSessionTicketModal}
            setIsOpen={setShowSessionTicketModal}
            ticket={getSessionTickets(activeSessionIdx)}
            setTicket={(tickets: EventTicket[]) => { setSessionTickets(activeSessionIdx, tickets); }}
            data={sessionEditData}
            setIdx={setSessionEditIdx}
            idx={sessionEditIdx}
            endDate={form.end_date}
            eventStartTime={form.start_time}
            eventEndTime={form.end_time}
            isAdmin={true}
          />
        </Context.Provider>
      )}

      {/* Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold mb-4">{editSessionIdx !== undefined ? "Edit Sesi" : "Tambah Sesi"}</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-sm font-medium text-dark">{t("admin.event.create.nama.sesi")}</label>
                <input
                  type="text"
                  className="w-full border-2 border-primary-light-200 rounded-lg p-2.5 mt-1 text-sm focus:border-primary-base focus:outline-none"
                  value={editSessionData.session_name}
                  onChange={(e) => setEditSessionData({ ...editSessionData, session_name: e.target.value })}
                  placeholder={t("admin.event.create.contoh.sesi.1.sesi.2.dll")}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-dark">{t("admin.event.create.tanggal.sesi")}</label>
                <input
                  type="date"
                  className="w-full border-2 border-primary-light-200 rounded-lg p-2.5 mt-1 text-sm focus:border-primary-base focus:outline-none"
                  value={editSessionData.session_date}
                  onChange={(e) => setEditSessionData({ ...editSessionData, session_date: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-dark">{t("admin.event.create.waktu.mulai")}</label>
                  <input
                    type="time"
                    className="w-full border-2 border-primary-light-200 rounded-lg p-2.5 mt-1 text-sm focus:border-primary-base focus:outline-none"
                    value={editSessionData.start_time}
                    onChange={(e) => setEditSessionData({ ...editSessionData, start_time: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-dark">{t("admin.event.create.waktu.selesai")}</label>
                  <input
                    type="time"
                    className="w-full border-2 border-primary-light-200 rounded-lg p-2.5 mt-1 text-sm focus:border-primary-base focus:outline-none"
                    value={editSessionData.end_time}
                    onChange={(e) => setEditSessionData({ ...editSessionData, end_time: e.target.value })}
                  />
                </div>
              </div>
              {sessionError && (
                <p className="text-danger text-sm">{sessionError}</p>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button
                color="secondary"
                label={t("admin.event.create.batal")}
                onClick={() => setShowSessionModal(false)}
              />
              <Button
                color="primary"
                label={editSessionIdx !== undefined ? "Simpan" : "Tambah"}
                onClick={saveSession}
              />
            </div>
          </div>
        </div>
      )}

      {/* Session Seatmap Modal */}
      <ModalM
        opened={showSessionSeatmap}
        onClose={() => setShowSessionSeatmap(false)}
        title={<p className="font-bold text-lg text-primary-dark">{t("admin.event.create.editor.denah.kursi.sesi")}</p>}
        size="xl"
        fullScreen
        padding={0}
        radius={0}
      >
        <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
          <Context.Provider value={{ seatmapData, setSeatmapData, ticket }}>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <Seatmap ref={sessionSeatmapRef} editable fullscreenState={[isFullscreenSessionSeatmap, setIsFullscreenSessionSeatmap]} />
            </div>
          </Context.Provider>
          <div className="flex justify-end items-center gap-3 p-4 border-t border-primary-light-200 bg-white flex-shrink-0">
            <Button
              color="secondary"
              label={t("admin.event.create.batal")}
              onClick={() => setShowSessionSeatmap(false)}
            />
            <Button
              color="primary"
              label={t("admin.event.create.simpan.seatmap")}
              onClick={() => {
                setShowSessionSeatmap(false);
              }}
            />
          </div>
        </div>
      </ModalM>
    </>
  );
};

export default CreateEventAdmin;
