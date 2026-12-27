import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Flex,
  Select as MantineSelect,
  TextInput as MantineTextInput,
  ActionIcon,
  Text,
  Box,
  Badge,
  Tooltip,
  Stack,
  Card as MantineCard,
  Button,
  Modal,
  Divider,
  Grid,
  Paper,
} from "@mantine/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarAlt,
  faUser,
  faStore,
  faTimes,
  faClock,
  faReceipt,
  faEye,
  faUndo
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useMediaQuery } from "@mantine/hooks";
import fetch from "@/utils/fetch";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import TablePagination from "@/components/TablePagination";
import * as XLSX from "xlsx";

// Matches actual API: GET creator-data/venue-transaction
type VenueDetail = {
  id?: number;
  name?: string;
  location_name?: string;
  contact_person_name?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  starting_price?: number;
  minimum_price?: number;
};

type DataResponse = {
  id?: number;
  invoice_no?: string;
  venue_id?: string;
  user_id?: string;
  total_qty?: number;
  total_price?: number;
  grandtotal?: number;
  admin_fee?: number;
  payment_method?: string;
  payment_status?: string;
  transaction_status_id?: number;
  start_date?: string;
  end_date?: string;
  event_name?: string | null;
  created_at?: string;
  updated_at?: string;
  venue?: VenueDetail;
  user?: {
    id?: number;
    name?: string;
    email?: string;
  };
  details?: any[];
};

export default function VenueTransaction() {
  const router = useRouter();
  const { t } = useTranslation();
  const [data, setData] = useState<DataResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterValue, setFilterValue] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [detailModalOpened, setDetailModalOpened] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<DataResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("paid");

  const isMobile = useMediaQuery("(max-width: 768px)");

  const handleViewDetail = (item: DataResponse) => {
    setSelectedTransaction(item);
    setDetailModalOpened(true);
  };

  const handleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
    setPage(1);
  };

  const SortIcon = ({ col }: { col: string }) => (
    <span style={{ marginLeft: 4, opacity: sortBy === col ? 1 : 0.3, cursor: "pointer" }}>
      {sortBy === col && sortDir === "desc" ? "â†“" : "â†‘"}
    </span>
  );

  const getData = async (params?: string) => {
    setLoading(true);
    await fetch<any, any>({
      url: "creator-data/venue-transaction?" + (params || ""),
      method: "GET",
      data: {},
      success: (response) => {
        // real response shape: { status, data: { current_page, data: [...] } }
        const res = response?.data ?? response;
        const list: DataResponse[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];
        setData(list);
      },
      error: () => {},
      complete: () => setLoading(false),
    });
  };

  useEffect(() => {
    getData();
  }, []);

  const parseDate = (dateString?: string): Date => {
    if (!dateString || dateString === "-") return new Date(0);
    try {
      const d = new Date(dateString);
      return isNaN(d.getTime()) ? new Date(0) : d;
    } catch {
      return new Date(0);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString || dateString === "-") return "-";
    try {
      const date = parseDate(dateString);
      if (date.getTime() === 0) return dateString;
      return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // Uses actual API fields: transaction_status_id + payment_status string
  const getStatusInfo = (item: DataResponse) => {
    const statusId = item.transaction_status_id;
    const statusStr = (item.payment_status || "").toLowerCase();

    if (statusId === 2 || statusStr.includes("paid") || statusStr.includes("success") || statusStr.includes("berhasil")) {
      return { text: "Paid", color: "green", key: "paid" };
    } else if (statusId === 1 || statusStr.includes("pending") || statusStr.includes("menunggu") || statusStr.includes("unpaid")) {
      return { text: "Pending", color: "yellow", key: "pending" };
    } else if (statusId === 3 || statusStr.includes("gagal") || statusStr.includes("failed") || statusStr.includes("cancel")) {
      return { text: "Gagal", color: "red", key: "failed" };
    } else if (statusId === 4 || statusStr.includes("expired")) {
      return { text: "Expired", color: "gray", key: "expired" };
    }
    return { text: item.payment_status || "-", color: "gray", key: "unknown" };
  };

  const filtered = useMemo(() => {
    let result = [...data];

    if (filterValue) {
      result = result.filter(
        (item) =>
          (item.event_name || "").toLowerCase().includes(filterValue.toLowerCase()) ||
          (item.user?.name || "").toLowerCase().includes(filterValue.toLowerCase()) ||
          (item.venue?.name || "").toLowerCase().includes(filterValue.toLowerCase())
      );
    }

    if (dateFilter) {
      const sel = new Date(dateFilter);
      sel.setHours(0, 0, 0, 0);
      result = result.filter((item) => {
        const d = parseDate(item.start_date);
        if (d.getTime() === 0) return false;
        d.setHours(0, 0, 0, 0);
        return d.getTime() === sel.getTime();
      });
    }

    if (statusFilter) {
      result = result.filter((item) => getStatusInfo(item).key === statusFilter);
    }

    return result;
  }, [data, filterValue, dateFilter, statusFilter]);

  // Statistik mengikuti hasil filter (search + tanggal + status):
  // Total Penjualan = rupiah Paid di dalam hasil filter;
  // Total Transaksi & Total Booking = jumlah baris hasil filter.
  const stats = useMemo(() => {
    const successfulTrans = filtered.filter(item => getStatusInfo(item).key === "paid");

    const totalSales = successfulTrans.reduce((sum, item) => sum + (item.grandtotal || item.total_price || 0), 0);
    const totalTransactions = filtered.length;
    const totalBooking = filtered.length;

    return { totalSales, totalTransactions, totalBooking };
  }, [filtered]);

  const sortedFiltered = useMemo(() => {
    if (!sortBy) return filtered;
    return [...filtered].sort((a: any, b: any) => {
      let vA = a[sortBy] ?? "";
      let vB = b[sortBy] ?? "";
      if (typeof vA === "string") vA = vA.toLowerCase();
      if (typeof vB === "string") vB = vB.toLowerCase();
      if (vA < vB) return sortDir === "asc" ? -1 : 1;
      if (vA > vB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [filtered, sortBy, sortDir]);

  const paginatedItems = sortedFiltered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handleExport = useCallback(() => {
    try {
      if (filtered.length === 0) {
        alert(t("venueTrx.exportEmpty"));
        return;
      }
      const exportData = filtered.map((item, index) => ({
        No: index + 1,
        Invoice: item.invoice_no || "-",
        "Tanggal Order": formatDate(item.created_at),
        "Nama Event": item.event_name || "-",
        Venue: item.venue?.name || "-",
        "Tanggal Event": formatDate(item.start_date),
        Client: item.user?.name || "-",
        Email: item.user?.email || "-",
        Total: item.grandtotal || item.total_price || 0,
        Status: getStatusInfo(item).text,
      }));
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Venue Transactions");
      const timestamp = new Date().toISOString().split("T")[0];
      XLSX.writeFile(wb, `venue-transactions-${timestamp}.xlsx`);
    } catch (err) {
      console.error("Error exporting venue transactions:", err);
      alert(t("venueTrx.exportError"));
    }
  }, [filtered, t]);

  const clearFilters = useCallback(() => {
    setFilterValue("");
    setDateFilter("");
    setStatusFilter("paid");
    setPage(1);
  }, []);

  const hasActiveFilters = filterValue || dateFilter || statusFilter !== "paid";

  return (
    <>
<Flex justify="space-between" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }} gap="md" mx={15} mt={15} mb={10}>
<Flex align="center" gap={15}>
<button
type="button"
onClick={() => router.push('/dashboard/venue')}
className="flex h-10 w-10 items-center justify-center shrink-0 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm"
>
<Icon icon="ph:arrow-left-bold" />
</button>
<Stack gap={0}>
<Text fw={800} style={{ fontSize: "clamp(20px, 5vw, 26px)" }} mb={0} c="dark.9">
{t('venue.transaction.title')}
</Text>
<Text size="sm" c="gray">
{t('venue.transaction.subtitle')}
</Text>
</Stack>
</Flex>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
          <MantineCard withBorder radius="md" p="xs">
            <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.transaction.totalSales')}</Text>
            <Text size="lg" fw={700}>Rp {stats.totalSales.toLocaleString('id-ID')}</Text>
          </MantineCard>
          <MantineCard withBorder radius="md" p="xs">
            <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.transaction.totalTransactions')}</Text>
            <Text size="lg" fw={700}>{stats.totalTransactions}</Text>
          </MantineCard>
          <MantineCard withBorder radius="md" p="xs">
            <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.transaction.totalBookings')}</Text>
            <Text size="lg" fw={700}>{stats.totalBooking}</Text>
          </MantineCard>
        </div>
      </Flex>

      <MantineCard p={25} m={15} withBorder radius="md">
        <Stack gap="xl">
          <Box mt={0}>
            {/* Filter row — satu baris, scroll-x di layar sempit */}
            <Flex justify="space-between" align="center" wrap="wrap" gap="sm" style={{ marginBottom: 12 }}>
              <MantineSelect
                value={rowsPerPage.toString()}
                onChange={(val) => {
                  setRowsPerPage(Number(val));
                  setPage(1);
                }}
                data={["10", "20", "50", "100"]}
                style={{ width: 70, flexShrink: 0 }}
                size="sm"
              />
              <Flex gap="sm" align="center" wrap="wrap" justify="flex-end">
              {/* Filter tanggal */}
              <MantineTextInput
                type="date"
                placeholder={t('venue.transaction.filterDate')}
                value={dateFilter}
                onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
                size="sm"
                style={{ width: 160, flexShrink: 0 }}
                leftSection={<FontAwesomeIcon icon={faCalendarAlt} style={{ width: 14 }} />}
              />

              {/* Filter status */}
              <MantineSelect
                placeholder={t('venue.transaction.filterStatus')}
                value={statusFilter}
                onChange={(val) => { setStatusFilter(val || ""); setPage(1); }}
                data={[
                  { value: "paid", label: t('venue.transaction.paid') },
                  { value: "pending", label: t('venue.transaction.pending') },
                  { value: "expired", label: t('venue.transaction.expired') },
                ]}
                style={{ width: 150, flexShrink: 0 }}
                size="sm"
                clearable
              />

              {/* Searchbar */}
              <MantineTextInput
                placeholder={t('venue.transaction.searchPlaceholder')}
                leftSection={<Icon icon="solar:magnifer-linear" width={18} />}
                value={filterValue}
                onChange={(e) => { setFilterValue(e.target.value); setPage(1); }}
                style={{ width: 280, flexShrink: 0 }}
                size="sm"
              />

              <Button
                variant="filled"
                color="green"
                radius="md"
                size="sm"
                onClick={handleExport}
                disabled={filtered.length === 0}
                leftSection={<Icon icon="uiw:download" width={18} />}
                className="shrink-0"
              >
                {t('venueTrx.export')}
              </Button>
              </Flex>
            </Flex>

            {/* Info row */}
            <Flex align="center" gap="sm" mb="md">
              <Text size="xs" c="gray">
                {t('venue.transaction.showing', {
                  range: filtered.length > 0
                    ? `${(page - 1) * rowsPerPage + 1}-${Math.min(page * rowsPerPage, filtered.length)}`
                    : "0",
                  count: filtered.length,
                })}
              </Text>
            </Flex>

            {/* Table — scroll-x di layar sempit */}
            <Box style={{ overflowX: "auto", overflowY: "auto", position: "relative" }}>
              <table
                style={{
                  width: "max-content",
                  minWidth: "100%",
                  borderCollapse: "collapse",
                  border: "1px solid #f0f0f0",
                }}
              >
                <thead>
                  <tr style={{ borderBottom: "2px solid #e8e8e8", backgroundColor: "#f5f7fa" }}>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "center",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        width: 48,
                      }}
                    >
                      #
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("invoice_no")}
                    >
                      Invoice <SortIcon col="invoice_no" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("created_at")}
                    >
                      {t('venue.transaction.colOrderDate')} <SortIcon col="created_at" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("event_name")}
                    >
                      {t('venue.transaction.colEvent')} <SortIcon col="event_name" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("venue")}
                    >
                      {t('venue.transaction.colVenue')} <SortIcon col="venue" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("start_date")}
                    >
                      {t('venue.transaction.colEventDate')} <SortIcon col="start_date" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                      }}
                      onClick={() => handleSort("user")}
                    >
                      {t('venue.transaction.colClient')} <SortIcon col="user" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        cursor: "pointer",
                        position: "sticky",
                        right: 48,
                        backgroundColor: "#f5f7fa",
                        zIndex: 2,
                        boxShadow: "-2px 0 5px rgba(0,0,0,0.06)",
                      }}
                      onClick={() => handleSort("payment_status")}
                    >
                      {t('common.status')} <SortIcon col="payment_status" />
                    </th>
                    <th
                      style={{
                        padding: "10px 14px",
                        textAlign: "center",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#777",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        position: "sticky",
                        right: 0,
                        backgroundColor: "#f5f7fa",
                        zIndex: 2,
                        boxShadow: "-2px 0 5px rgba(0,0,0,0.06)",
                      }}
                    >
                      {t('common.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "60px 14px", textAlign: "center" }}>
                        <Flex justify="center" align="center" gap="sm">
                          <div
                            className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              border: "3px solid #e9ecef",
                              borderTopColor: "#228be6",
                              animation: "spin 0.8s linear infinite",
                            }}
                          />
                          <Text size="sm" c="dimmed">{t('common.loading')}</Text>
                        </Flex>
                      </td>
                    </tr>
                  ) : paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "60px 14px", textAlign: "center" }}>
                        <Stack align="center" gap={8}>
                          <FontAwesomeIcon icon={faStore} style={{ width: 36, height: 36, color: "#adb5bd" }} />
                          <Text size="sm" c="dimmed" fw={500}>{t('venue.transaction.noTransactions')}</Text>
                          {hasActiveFilters && (
                            <Text size="xs" c="gray">
                              {t('venue.transaction.tryChangingFilter')}{" "}
                              <span
                                style={{ color: "#228be6", cursor: "pointer" }}
                                onClick={clearFilters}
                              >
                                {t('venue.transaction.clearFilter')}
                              </span>
                            </Text>
                          )}
                        </Stack>
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item, idx) => {
                      const rowNumber = (page - 1) * rowsPerPage + idx + 1;
                      const statusInfo = getStatusInfo(item);
                      return (
                        <tr
                          key={item.id ?? idx}
                          style={{ borderBottom: "1px solid #f0f0f0" }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8fafd")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "")}
                        >
                          {/* No */}
                          <td
                            style={{
                              padding: "12px 14px",
                              whiteSpace: "nowrap",
                              textAlign: "center",
                              width: 48,
                            }}
                          >
                            <Text size="sm" c="dimmed" fw={500}>
                              {rowNumber}
                            </Text>
                          </td>

                          {/* Invoice No */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Flex align="center" gap={6}>
                              <FontAwesomeIcon
                                icon={faReceipt}
                                style={{ width: 12, height: 12, color: "#868e96" }}
                              />
                              <Text 
                                size="sm" 
                                fw={600} 
                                c="blue" 
                                style={{ 
                                  fontFamily: "monospace", 
                                  letterSpacing: 0.5,
                                  cursor: "pointer",
                                  textDecoration: "underline"
                                }}
                                onClick={() => {
                                  const isProd = typeof window !== 'undefined' && window.location.hostname === 'kolektix.com';
                                  const baseUrl = isProd ? 'https://kolektix.com' : 'https://kolektix.my.id';
                                  window.open(`${baseUrl}/venue-invoice/${item.invoice_no}`, '_blank');
                                }}
                              >
                                {item.invoice_no || "-"}
                              </Text>
                            </Flex>
                          </td>

                          {/* Tanggal Order */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Text size="sm" fw={600}>
                              {formatDate(item.created_at)}
                            </Text>
                          </td>

                          {/* Nama Event */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Text size="sm" fw={600}>
                              {item.event_name || "-"}
                            </Text>
                          </td>

                          {/* Venue */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Flex align="center" gap={6}>
                              <FontAwesomeIcon
                                icon={faStore}
                                style={{ width: 12, height: 12, color: "#868e96" }}
                              />
                              <Box>
                                <Text size="sm">{item.venue?.name || "-"}</Text>
                                {item.venue?.location_name && (
                                  <Text size="xs" c="dimmed">{item.venue.location_name}</Text>
                                )}
                              </Box>
                            </Flex>
                          </td>

                          {/* Tanggal Event */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Flex align="center" gap={6}>
                              <FontAwesomeIcon
                                icon={faCalendarAlt}
                                style={{ width: 12, height: 12, color: "#868e96" }}
                              />
                              <Box>
                                <Text size="sm" fw={600}>
                                  {formatDate(item.start_date)}
                                </Text>
                                {item.end_date && item.end_date !== item.start_date && (
                                  <Text size="xs" c="dimmed">
                                    {t('venue.transaction.until')} {formatDate(item.end_date)}
                                  </Text>
                                )}
                              </Box>
                            </Flex>
                          </td>

                          {/* Client */}
                          <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                            <Flex align="center" gap={6}>
                              <FontAwesomeIcon
                                icon={faUser}
                                style={{ width: 12, height: 12, color: "#868e96" }}
                              />
                              <Box>
                                <Text size="sm">{item.user?.name || "-"}</Text>
                                {item.user?.email && (
                                  <Text size="xs" c="dimmed">{item.user.email}</Text>
                                )}
                              </Box>
                            </Flex>
                          </td>

                          {/* Status â€” sticky */}
                          <td
                            style={{
                              padding: "12px 14px",
                              whiteSpace: "nowrap",
                              position: "sticky",
                              right: 48,
                              backgroundColor: "white",
                              zIndex: 1,
                              boxShadow: "-2px 0 5px rgba(0,0,0,0.07)",
                            }}
                          >
                            <Badge
                              color={statusInfo.color}
                              variant="filled"
                              style={{ fontWeight: 600, width: "100%", minWidth: "max-content" }}
                            >
                              {statusInfo.text}
                            </Badge>
                          </td>

                          {/* Action â€” sticky */}
                          <td
                            style={{
                              padding: "12px 14px",
                              whiteSpace: "nowrap",
                              position: "sticky",
                              right: 0,
                              backgroundColor: "white",
                              zIndex: 1,
                              boxShadow: "-2px 0 5px rgba(0,0,0,0.07)",
                              textAlign: "center"
                            }}
                          >
                            <ActionIcon
                              variant="subtle"
                              color="blue"
                              onClick={() => handleViewDetail(item)}
                            >
                              <FontAwesomeIcon icon={faEye} style={{ width: 14, height: 14 }} />
                            </ActionIcon>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </Box>

            {/* Empty state sudah ada di dalam tbody */}

            {/* Pagination footer â€” standar TablePagination */}
            <TablePagination
              page={page}
              onPageChange={setPage}
              total={filtered.length}
              rowsPerPage={rowsPerPage}
              unit="transaksi"
            />
          </Box>
        </Stack>
      </MantineCard>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Transaction Detail Modal */}
      <Modal
        opened={detailModalOpened}
        onClose={() => setDetailModalOpened(false)}
        title={<Text fw={700}>{t('venue.transaction.detailTitle')}</Text>}
        size="lg"
        radius="md"
      >
        {selectedTransaction && (
          <Stack gap="md">
            <Grid>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{t('venue.transaction.invoiceNo')}</Text>
                <Text fw={700} c="blue" style={{ fontFamily: "monospace" }}>{selectedTransaction.invoice_no}</Text>
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{t('common.status')}</Text>
                <Badge color={getStatusInfo(selectedTransaction).color} variant="filled">
                  {getStatusInfo(selectedTransaction).text}
                </Badge>
              </Grid.Col>
            </Grid>

            <Divider />

            <Grid>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{t('venue.transaction.colOrderDate')}</Text>
                <Text fw={600}>{formatDate(selectedTransaction.created_at)}</Text>
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{t('venue.transaction.paymentMethod')}</Text>
                <Text fw={600}>{selectedTransaction.payment_method?.toLowerCase() === 'xendit' ? 'QRIS' : selectedTransaction.payment_method || "-"}</Text>
              </Grid.Col>
            </Grid>

            <Divider variant="dashed" />

            <Box>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700} mb={4}>{t('venue.transaction.eventVenueInfo')}</Text>
              <Paper withBorder p="sm" radius="md" bg="gray.0">
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Text size="xs" c="dimmed">{t('venue.transaction.colEvent')}</Text>
                    <Text fw={600}>{selectedTransaction.event_name || "-"}</Text>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Text size="xs" c="dimmed">{t('venue.transaction.colVenue')}</Text>
                    <Text fw={600}>{selectedTransaction.venue?.name || "-"}</Text>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Text size="xs" c="dimmed">{t('venue.transaction.eventDate')}</Text>
                    <Text fw={600}>
                      {formatDate(selectedTransaction.start_date)} 
                      {selectedTransaction.end_date && selectedTransaction.end_date !== selectedTransaction.start_date && ` - ${formatDate(selectedTransaction.end_date)}`}
                    </Text>
                  </Grid.Col>
                </Grid>
              </Paper>
            </Box>

            <Box>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700} mb={4}>{t('venue.transaction.clientInfo')}</Text>
              <Paper withBorder p="sm" radius="md" bg="gray.0">
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Text size="xs" c="dimmed">{t('venue.transaction.colClient')}</Text>
                    <Text fw={600}>{selectedTransaction.user?.name || "-"}</Text>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Text size="xs" c="dimmed">{t('common.email')}</Text>
                    <Text fw={600}>{selectedTransaction.user?.email || "-"}</Text>
                  </Grid.Col>
                </Grid>
              </Paper>
            </Box>

            <Divider />

            <Flex justify="space-between" align="center">
              <Text fw={700}>{t('venue.pos.totalPayment')}</Text>
              <Text fw={800} size="xl" c="blue">
                Rp {(selectedTransaction.grandtotal || selectedTransaction.total_price || 0).toLocaleString('id-ID')}
              </Text>
            </Flex>

          </Stack>
        )}
      </Modal>

      {/* Separate Fixed Footer outside Modal */}
      {detailModalOpened && selectedTransaction && (
        <Box
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'white',
            padding: '16px clamp(16px, 4vw, 40px)',
            borderTop: '1px solid #e9ecef',
            boxShadow: '0 -4px 12px rgba(0,0,0,0.08)',
            zIndex: 1000,
            transition: 'left 0.3s ease',
          }}
        >
          <Flex justify="flex-end" gap="md" maw={1400} mx="auto" wrap="wrap">
            <Button
              variant="default"
              size="md"
              radius="md"
              onClick={() => setDetailModalOpened(false)}
              leftSection={<FontAwesomeIcon icon={faTimes} />}
              w={{ base: "100%", sm: "auto" }}
              style={{ minWidth: 120, border: '1px solid #d1d5db' }}
            >
              {t('common.close')}
            </Button>
            <Button
              variant="filled"
              color="blue"
              size="md"
              radius="md"
              onClick={() => {
                const isProd = typeof window !== 'undefined' && window.location.hostname === 'kolektix.com';
                const baseUrl = isProd ? 'https://kolektix.com' : 'https://kolektix.my.id';
                window.open(`${baseUrl}/venue-invoice/${selectedTransaction.invoice_no}`, '_blank');
              }}
              leftSection={<FontAwesomeIcon icon={faReceipt} />}
              w={{ base: "100%", sm: "auto" }}
              style={{ minWidth: 200 }}
            >
              {t('venue.transaction.viewInvoiceFull')}
            </Button>
          </Flex>
        </Box>
      )}
    </>
  );
}