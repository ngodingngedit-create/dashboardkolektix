import { Get } from "@/utils/REST";
import { Accordion, Alert, Badge, Box, Center, Flex, Loader, Modal, Pagination, Select, Stack, Text, TextInput, Title, Button, ActionIcon, Tooltip } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import * as XLSX from "xlsx";
import moment from "moment";
import styles from "./styles.module.css";

type CreatorOption = { value: string; label: string };

const getOrderList = (response: any): Record<string, unknown>[] => {
  const candidates = [response?.data?.data, response?.data, response?.orders, response?.data?.orders];
  return candidates.find(Array.isArray) ?? [];
};

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) return value.map(formatValue).filter((item) => item !== "-").join(", ") || "-";
  if (typeof value === "object") return "-";
  return String(value);
};

const isScalar = (value: unknown) => value === null || ["string", "number", "boolean"].includes(typeof value);

const searchableValues = (value: unknown): string[] => {
  if (isScalar(value)) return value == null ? [] : [String(value)];
  if (Array.isArray(value)) return value.flatMap(searchableValues);
  if (value && typeof value === "object") return Object.values(value).flatMap(searchableValues);
  return [];
};

const getNestedValue = (value: unknown, ...keys: string[]): unknown => {
  for (const key of keys) {
    const result = key.split(".").reduce<unknown>((current, part) => {
      if (current && typeof current === "object") return (current as Record<string, unknown>)[part];
      return undefined;
    }, value);
    if (result !== undefined && result !== null && result !== "") return result;
  }
  return undefined;
};

const getTickets = (order: Record<string, unknown>) => Array.isArray(order.tickets) ? order.tickets as Record<string, unknown>[] : [];
const getGroupedTickets = (order: Record<string, unknown>) => {
  const groups = new Map<string, Record<string, unknown>[]>();
  getTickets(order).forEach((ticket) => {
    const session = String(getNestedValue(ticket, "shuttle_session.name") ?? "-");
    const trip = String(getNestedValue(ticket, "trip_status.name") ?? "-");
    const key = `${session}\u0000${trip}`;
    groups.set(key, [...(groups.get(key) ?? []), ticket]);
  });
  return Array.from(groups.values());
};
const getTicketValues = (order: Record<string, unknown>, value: (ticket: Record<string, unknown>) => unknown) => getTickets(order).map(value).filter((item) => item !== undefined && item !== null && item !== "");
const getTicketFieldValues = (order: Record<string, unknown>, path: string) => getTickets(order).map((ticket) => getNestedValue(ticket, path)).filter((item): item is string => typeof item === "string");
const joinValues = (values: unknown[]) => formatValue(values);
const formatDate = (value: unknown) => value ? moment(String(value)).isValid() ? moment(String(value)).format("DD MMM YYYY HH:mm") : String(value) : "-";
const formatDateOnly = (value: unknown) => value ? moment(String(value)).isValid() ? moment(String(value)).format("DD MMM YYYY") : String(value) : "-";
const getOrderDate = (order: Record<string, unknown>) => order.created_at;
const getDepartureDate = (order: Record<string, unknown>) => getTicketValues(order, (ticket) => getNestedValue(ticket, "shuttle_session.departure_date"));
const getSession = (order: Record<string, unknown>) => getTicketValues(order, (ticket) => getNestedValue(ticket, "shuttle_session.name"));
const getTrip = (order: Record<string, unknown>) => getTicketValues(order, (ticket) => getNestedValue(ticket, "trip_status.name"));
const getTicketType = (order: Record<string, unknown>) => getTicketValues(order, (ticket) => getNestedValue(ticket, "ticket.name"));
const getCustomer = (order: Record<string, unknown>) => getNestedValue(order, "pemesan.passenger_name");
const getEmail = (order: Record<string, unknown>) => getNestedValue(order, "pemesan.email");
const getPhone = (order: Record<string, unknown>) => getNestedValue(order, "pemesan.phone");
const getQty = (order: Record<string, unknown>) => getTickets(order).reduce((sum, ticket) => sum + (Number(ticket.qty_ticket) || 0), 0) || Number(order.total_qty) || 0;
const getSeats = (order: Record<string, unknown>) => getTicketValues(order, (ticket) => ticket.order_seat_number);
const getSeatQty = (order: Record<string, unknown>) => getSeats(order).length;
const getStatus = (order: Record<string, unknown>) => order.payment_status;
const getInvoice = (order: Record<string, unknown>) => order.invoice_no;

const getFlatValues = (order: Record<string, unknown>) => [getInvoice(order), getOrderDate(order), getCustomer(order), getEmail(order), getPhone(order), getTicketType(order), getDepartureDate(order), getSession(order), getTrip(order), getQty(order), getSeats(order), getSeatQty(order), getStatus(order)];

export default function ShuttleSalesReport() {
  const [creators, setCreators] = useState<CreatorOption[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<string | null>(null);
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [loadingCreators, setLoadingCreators] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [session, setSession] = useState("all");
  const [ticketType, setTicketType] = useState("all");
  const [orderDate, setOrderDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Record<string, unknown> | null>(null);
  const perPage = 20;

  useEffect(() => {
    let active = true;
    Get("creator", {})
      .then((response: any) => {
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : Array.isArray(response?.data?.items)
              ? response.data.items
              : [];
        if (active) {
          setCreators(list
            .filter((creator: any) => creator?.id !== undefined && creator?.id !== null)
            .map((creator: any) => ({
              value: String(creator.id),
              label: String(creator.name || creator.has_user?.name || `Creator #${creator.id}`),
            })));
        }
      })
      .catch(() => {
        if (active) notifications.show({ title: "Gagal", message: "Gagal mengambil daftar creator", color: "red" });
      })
      .finally(() => {
        if (active) setLoadingCreators(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedCreator) {
      setOrders([]);
      setError("");
      return;
    }
    let active = true;
    setLoadingOrders(true);
    setError("");
    Get(`shuttle-order?creator_id=${encodeURIComponent(selectedCreator)}`, {})
      .then((response: any) => {
        if (active) setOrders(getOrderList(response));
      })
      .catch(() => {
        if (active) {
          setOrders([]);
          setError("Gagal mengambil report penjualan shuttle. Coba pilih creator kembali.");
        }
      })
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => { active = false; };
  }, [selectedCreator]);

  const sessions = useMemo(() => Array.from(new Set(orders.map(getSession).filter(Boolean).map(String))), [orders]);
  const ticketTypes = useMemo(() => Array.from(new Set(orders.map(getTicketType).filter(Boolean).map(String))), [orders]);
  const statuses = useMemo(() => Array.from(new Set(orders.map(getStatus).filter(Boolean).map(String))), [orders]);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const purchaseDay = getOrderDate(order) ? moment(String(getOrderDate(order))).format("YYYY-MM-DD") : "";
      const hasSession = session === "all" || getTicketFieldValues(order, "shuttle_session.name").includes(session);
      const hasTicketType = ticketType === "all" || getTicketFieldValues(order, "ticket.name").includes(ticketType);
      return (!query || getFlatValues(order).some((value) => searchableValues(value).some((text) => text.toLowerCase().includes(query))))
        && (status === "all" || String(getStatus(order) ?? "") === status)
        && hasSession
        && hasTicketType
        && (!orderDate || purchaseDay === orderDate);
    }).sort((a, b) => String(getOrderDate(b) ?? "").localeCompare(String(getOrderDate(a) ?? "")));
  }, [orders, search, status, session, ticketType, orderDate]);
  const paidOrders = visibleOrders.filter((order) => String(getStatus(order) ?? "").toUpperCase() === "PAID");
  const paidTicketSummary = useMemo(() => {
    const summary = new Map<string, { qty: number; revenue: number }>();
    paidOrders.forEach((order) => getTickets(order).forEach((ticket) => {
      const name = String(getNestedValue(ticket, "ticket.name") ?? "Tiket");
      const sessionName = String(getNestedValue(ticket, "shuttle_session.name") ?? "");
      const key = [name, sessionName].filter(Boolean).join(" - ");
      const current = summary.get(key) ?? { qty: 0, revenue: 0 };
      const qty = Number(ticket.qty_ticket) || 0;
      current.qty += qty;
      current.revenue += Number(ticket.subtotal_price) || (Number(ticket.price) || 0) * qty;
      summary.set(key, current);
    }));
    return Array.from(summary, ([name, values]) => ({ name, ...values }));
  }, [paidOrders]);
  const totalPaidQty = paidOrders.reduce((sum, order) => sum + getQty(order), 0);
  const totalPaidRevenue = paidOrders.reduce((sum, order) => sum + (Number(order.grandtotal) || 0), 0);
  const totalPages = Math.ceil(visibleOrders.length / perPage) || 1;
  const pageOrders = visibleOrders.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [selectedCreator, search, status, session, ticketType, orderDate]);

  const exportToExcel = () => {
    const rows = visibleOrders.map((order, index) => ({
      No: index + 1,
      Invoice: formatValue(getInvoice(order)),
      "Tanggal Order": formatDate(getOrderDate(order)),
      Nama: formatValue(getCustomer(order)),
      Email: formatValue(getEmail(order)),
      "No Telp": formatValue(getPhone(order)),
      "Jenis Tiket": formatValue(getTicketType(order)),
      "Tanggal Berangkat": formatValue(getDepartureDate(order)),
      Sesi: formatValue(getSession(order)),
      Trip: formatValue(getTrip(order)),
      Qty: formatValue(getQty(order)),
      Seat: formatValue(getSeats(order)),
      "Qty Seat": formatValue(getSeatQty(order)),
      Status: formatValue(getStatus(order)),
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report Shuttle");
    XLSX.writeFile(workbook, `report-shuttle-${moment().format("YYYY-MM-DD")}.xlsx`);
  };

  return (
    <Box p="md" style={{ fontFamily: "Poppins, sans-serif" }}>
      <Stack gap="lg">
        <div>
          <Title order={2}>Report Penjualan Shuttle</Title>
          <Text c="dimmed" size="sm">Data penjualan shuttle berdasarkan creator.</Text>
        </div>
        {selectedCreator && (
          <Box className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <Box p="md" style={{ minHeight: 112, display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #e9ecef", borderRadius: 12 }}>
              <Center w={52} h={52} style={{ flexShrink: 0, borderRadius: 12, background: "#eaf2ff", color: "#0b387c" }}><Icon icon="carbon:ticket" width={25} /></Center>
              <div><Text size="xs" fw={700} c="dimmed" tt="uppercase">Total Transaksi Terjual</Text><Text size="xl" fw={800} c="#17365d">{paidOrders.length}</Text></div>
            </Box>
            <Box p="md" style={{ minHeight: 112, display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #e9ecef", borderRadius: 12 }}>
              <Center w={52} h={52} style={{ flexShrink: 0, borderRadius: 12, background: "#eaf2ff", color: "#0b387c" }}><Icon icon="carbon:group" width={25} /></Center>
              <div><Text size="xs" fw={700} c="dimmed" tt="uppercase">Total Seat Terjual</Text><Text size="xl" fw={800} c="#17365d">{totalPaidQty}</Text></div>
            </Box>
            <Box p="md" style={{ minHeight: 112, display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #e9ecef", borderRadius: 12 }}>
              <Center w={52} h={52} style={{ flexShrink: 0, borderRadius: 12, background: "#eaf2ff", color: "#0b387c" }}><Text fw={800} c="#0b387c">Rp</Text></Center>
              <div><Text size="xs" fw={700} c="dimmed" tt="uppercase">Total Pendapatan</Text><Text size="xl" fw={800} c="#17365d">Rp {totalPaidRevenue.toLocaleString("id-ID")}</Text></div>
            </Box>
            {paidTicketSummary.map((item) => (
              <Box key={item.name} p="md" style={{ minHeight: 112, display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #e9ecef", borderRadius: 12 }}>
                <Center w={52} h={52} style={{ flexShrink: 0, borderRadius: 12, background: "#eaf2ff", color: "#0b387c" }}><Icon icon="carbon:tag" width={25} /></Center>
                <div style={{ minWidth: 0 }}><Text size="xs" fw={700} c="dimmed" lineClamp={2}>{item.name}</Text><Text fw={800} c="#17365d">{item.qty} tiket</Text><Text size="sm" c="dimmed">Rp {item.revenue.toLocaleString("id-ID")}</Text></div>
              </Box>
            ))}
          </Box>
        )}
        <Box p="md" style={{ backgroundColor: "white", border: "1px solid #e9ecef", borderRadius: 8 }}>
          <Flex gap="sm" align="flex-end" wrap="wrap" mb="md" className={styles.filters}>
            <Select
              label="Pilih Creator"
              placeholder={loadingCreators ? "Memuat creator..." : "Cari creator..."}
              data={creators}
              value={selectedCreator}
              onChange={(value) => {
                setSelectedCreator(value);
                setStatus("all");
                setSession("all");
                setTicketType("all");
                setOrderDate("");
                setSearch("");
              }}
              searchable
              clearable
              nothingFoundMessage="Creator tidak ditemukan"
              disabled={loadingCreators}
              w={220}
              size="sm"
            />
            <TextInput label="Data Transaksi" placeholder="Cari ID, Nama..." leftSection={<Icon icon="carbon:search" />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} w={220} size="sm" />
            <Select
              label="Status"
              value={status}
              onChange={(value) => setStatus(value || "all")}
              data={[{ value: "all", label: "Semua Status" }, ...statuses.map((value) => ({ value, label: value }))]}
              w={150}
              size="sm"
              leftSection={<Icon icon="carbon:filter" />}
            />
            <Select label="Sesi" value={session} onChange={(value) => setSession(value || "all")} data={[{ value: "all", label: "Semua Sesi" }, ...sessions.map((value) => ({ value, label: value }))]} w={150} size="sm" />
            <Select label="Jenis Tiket" value={ticketType} onChange={(value) => setTicketType(value || "all")} data={[{ value: "all", label: "Semua Jenis Tiket" }, ...ticketTypes.map((value) => ({ value, label: value }))]} w={190} size="sm" />
            <TextInput label="Tanggal Order" type="date" value={orderDate} onChange={(event) => setOrderDate(event.currentTarget.value)} w={160} size="sm" />
            <Button color="#0b387c" leftSection={<Icon icon="carbon:download" />} onClick={exportToExcel} disabled={!visibleOrders.length} size="sm">Export Excel</Button>
          </Flex>
          {error && <Alert color="red" title="Report gagal dimuat">{error}</Alert>}
          {!selectedCreator ? (
            <Center mih={180}><Text c="dimmed">Pilih creator untuk melihat report penjualan.</Text></Center>
          ) : loadingOrders ? (
            <Center mih={180}><Loader aria-label="Memuat report penjualan" /></Center>
          ) : orders.length === 0 ? (
            <Center mih={180}><Text c="dimmed">Belum ada data penjualan shuttle untuk creator ini.</Text></Center>
          ) : visibleOrders.length === 0 ? (
            <Center mih={180}><Text c="dimmed">Tidak ada penjualan yang cocok dengan pencarian.</Text></Center>
          ) : (
            <>
              <Box style={{ overflowX: "auto", position: "relative" }}>
                <table style={{ width: "100%", minWidth: 1500, borderCollapse: "collapse", border: "1px solid #f0f0f0" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #e8e8e8", backgroundColor: "#f5f7fa" }}>
                      {["No", "Invoice", "Tanggal Order", "Nama", "Email", "No Telp", "Jenis Tiket", "Tanggal Berangkat", "Sesi", "Trip", "Qty", "Seat", "Qty Seat", "Status", "Aksi"].map((label) => <th key={label} style={{ padding: "10px 12px", textAlign: label === "No" || label === "Qty" || label === "Qty Seat" ? "center" : "left", fontSize: 12, fontWeight: 700, color: "#555", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {pageOrders.map((order, index) => (
                      <tr key={String(order.id ?? getInvoice(order) ?? (page - 1) * perPage + index)} style={{ borderBottom: "1px solid #f0f0f0" }} onMouseEnter={(event) => { event.currentTarget.style.backgroundColor = "#f8fafd"; }} onMouseLeave={(event) => { event.currentTarget.style.backgroundColor = ""; }}>
                        <td style={{ padding: "12px", textAlign: "center", whiteSpace: "nowrap" }}><Text size="sm" c="dimmed">{(page - 1) * perPage + index + 1}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><a href={`https://kolektix.com/shuttle-invoice/${encodeURIComponent(String(getInvoice(order) ?? ""))}`} style={{ color: "#0b387c", fontWeight: 600, textDecoration: "none" }}>{formatValue(getInvoice(order))}</a></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatDate(getOrderDate(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getCustomer(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm" c="dimmed">{formatValue(getEmail(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getPhone(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getTicketType(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getDepartureDate(order).map(formatDateOnly))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getSession(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getTrip(order))}</Text></td>
                        <td style={{ padding: "12px", textAlign: "center" }}><Text size="sm">{formatValue(getQty(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Text size="sm">{formatValue(getSeats(order))}</Text></td>
                        <td style={{ padding: "12px", textAlign: "center" }}><Text size="sm">{formatValue(getSeatQty(order))}</Text></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Button color={String(getStatus(order) ?? "").toUpperCase() === "PAID" ? "green" : String(getStatus(order) ?? "").toUpperCase() === "EXPIRED" ? "gray" : String(getStatus(order) ?? "").toUpperCase() === "PENDING" ? "yellow" : "gray"} variant="filled" size="xs" fullWidth style={{ minWidth: 100, color: "white" }}>{formatValue(getStatus(order))}</Button></td>
                        <td style={{ padding: "12px", whiteSpace: "nowrap" }}><Tooltip label="Lihat detail order"><ActionIcon variant="subtle" color="#0b387c" aria-label={`Lihat detail ${formatValue(getInvoice(order))}`} onClick={() => setSelectedOrder(order)}><Icon icon="carbon:view" /></ActionIcon></Tooltip></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
              <Flex justify="space-between" align="center" mt="md" wrap="wrap" gap="sm">
                <Text size="sm" c="dimmed">Menampilkan {(page - 1) * perPage + 1}–{Math.min(page * perPage, visibleOrders.length)} dari {visibleOrders.length} penjualan</Text>
                <Pagination value={page} onChange={setPage} total={totalPages} radius="md" size="sm" withEdges />
              </Flex>
            </>
          )}
        </Box>
        <Modal opened={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)} title="Detail Order Shuttle" size="lg" radius="md">
          {selectedOrder && <Stack gap="md">
            <Box p="md" style={{ background: "#f5f8fc", border: "1px solid #e2eaf4", borderRadius: 10 }}>
              <Flex justify="space-between" align="flex-start" gap="md" wrap="wrap">
                <div><Text size="xs" fw={700} c="dimmed" tt="uppercase">Invoice</Text><Text size="lg" fw={800} c="#17365d">{formatValue(getInvoice(selectedOrder))}</Text><Text size="sm" c="dimmed">{formatDate(getOrderDate(selectedOrder))}</Text></div>
                <Stack gap={4} align="flex-end"><Badge color={String(getStatus(selectedOrder) ?? "").toUpperCase() === "PAID" ? "green" : String(getStatus(selectedOrder) ?? "").toUpperCase() === "PENDING" ? "yellow" : "gray"} variant="light">{formatValue(getStatus(selectedOrder))}</Badge><Text fw={800} c="#17365d">Rp {Number(selectedOrder.grandtotal || 0).toLocaleString("id-ID")}</Text></Stack>
              </Flex>
            </Box>
            <Accordion variant="separated" radius="md" defaultValue="pemesan">
              <Accordion.Item value="pemesan">
                <Accordion.Control icon={<Icon icon="carbon:user" color="#0b387c" />}>Data Pemesan</Accordion.Control>
                <Accordion.Panel><Stack gap="xs">{[["Nama", getCustomer(selectedOrder)], ["Email", getEmail(selectedOrder)], ["No Telp", getPhone(selectedOrder)]].map(([label, value]) => <Flex key={String(label)} justify="space-between" gap="md"><Text size="sm" fw={600} c="dimmed">{String(label)}</Text><Text size="sm" ta="right">{formatValue(value)}</Text></Flex>)}</Stack></Accordion.Panel>
              </Accordion.Item>
              <Accordion.Item value="tiket">
                <Accordion.Control icon={<Icon icon="carbon:ticket" color="#0b387c" />}>Perjalanan & Tiket ({getGroupedTickets(selectedOrder).length})</Accordion.Control>
                <Accordion.Panel><Stack gap="md">
                  {getGroupedTickets(selectedOrder).map((group, groupIndex) => {
                    const firstTicket = group[0];
                    return <Box key={`${String(getNestedValue(firstTicket, "shuttle_session.name"))}-${String(getNestedValue(firstTicket, "trip_status.name"))}-${groupIndex}`} p="sm" style={{ border: "1px solid #e9ecef", borderRadius: 8 }}>
                      <Flex justify="space-between" align="center" gap="sm" mb="sm" wrap="wrap">
                        <div><Text fw={700} c="#17365d">{formatValue(getNestedValue(firstTicket, "shuttle_session.name"))}</Text><Text size="xs" c="dimmed">{formatDateOnly(getNestedValue(firstTicket, "shuttle_session.departure_date"))}</Text></div>
                        <Badge variant="light" color="blue">{formatValue(getNestedValue(firstTicket, "trip_status.name"))}</Badge>
                      </Flex>
                      <Stack gap="xs">
                        {group.map((ticket, index) => <Flex key={String(ticket.id ?? index)} justify="space-between" gap="md" p="xs" style={{ background: "#f8fafd", borderRadius: 6 }} wrap="wrap">
                          <div><Text size="sm" fw={600}>{formatValue(getNestedValue(ticket, "ticket.name"))}</Text><Text size="xs" c="dimmed">Rp {Number(ticket.subtotal_price || ticket.price || 0).toLocaleString("id-ID")}</Text></div>
                          <Flex gap="lg"><div><Text size="xs" c="dimmed">Qty</Text><Text size="sm">{formatValue(ticket.qty_ticket)}</Text></div><div><Text size="xs" c="dimmed">Seat</Text><Text size="sm">{formatValue(ticket.order_seat_number)}</Text></div></Flex>
                        </Flex>)}
                      </Stack>
                    </Box>;
                  })}
                </Stack></Accordion.Panel>
              </Accordion.Item>
              <Accordion.Item value="pembayaran">
                <Accordion.Control icon={<Icon icon="carbon:wallet" color="#0b387c" />}>Pembayaran</Accordion.Control>
                <Accordion.Panel><Stack gap="xs">{[["Status", getStatus(selectedOrder)], ["Total Tiket", selectedOrder.total_price], ["Voucher", selectedOrder.total_voucher], ["Biaya Admin", selectedOrder.admin_fee], ["PPN", selectedOrder.ppn], ["Grand Total", selectedOrder.grandtotal]].map(([label, value]) => <Flex key={String(label)} justify="space-between" gap="md"><Text size="sm" fw={600} c="dimmed">{String(label)}</Text><Text size="sm" ta="right">{String(label) === "Status" ? formatValue(value) : `Rp ${Number(value || 0).toLocaleString("id-ID")}`}</Text></Flex>)}</Stack></Accordion.Panel>
              </Accordion.Item>
            </Accordion>
          </Stack>}
        </Modal>
      </Stack>
    </Box>
  );
}
