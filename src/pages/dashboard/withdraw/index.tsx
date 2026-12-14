import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faFileExcel } from "@fortawesome/free-solid-svg-icons";
import { Get } from "@/utils/REST";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { useTranslation } from "react-i18next";
import TablePagination from "@/components/TablePagination";
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  Loader,
  Modal,
  NumberFormatter,
  ScrollArea,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useDisclosure, useListState } from "@mantine/hooks";
import useLoggedUser from "@/utils/useLoggedUser";
import { formatDate } from "@/utils/useFormattedDate";
import fetch from "@/utils/fetch";
import WithdrawPreview from "@/components/Withdraw/WithdrawPreview";

interface SaldoData {
  status: boolean;
  creator_id?: number;
  total_event_transactions?: number;
  total_event_withdraws?: number;
  event_saldo?: number;
  total_order_product?: number;
  total_saldo?: number;
}

interface WithdrawHistory {
  id: number;
  event_id?: number | null;
  user_id: number | null;
  user_bank_id: string;
  invoice_no: string;
  amount: number;
  name: string;
  bank_account: number | null;
  status: string;
  transaction_status_id?: number | null;
  category?: string;
  bank?: {
    type_bank?: string;
    account_name?: string;
    account_number?: string;
  } | null;
  created_at: string;
}

const getStatusText = (statusId: any) => {
  switch (statusId) {
    case 1:
      return "Pending";
    case 2:
      return "Verified";
    case 3:
      return "Failed";
    case 4:
      return "Expired";
    default:
      return "Unknown";
  }
};

const getStatusColor = (statusId: any) => {
  switch (statusId) {
    case 1:
      return "yellow";
    case 2:
      return "green";
    case 3:
      return "red";
    case 4:
      return "gray";
    default:
      return "gray";
  }
};

const getCategoryLabel = (item: WithdrawHistory) => {
  if (item.category) return item.category;
  if (item.event_id != null) return "Event";
  return "Merchandise";
};

const PER_PAGE = 10;

const WithDraw = () => {
  const user = useLoggedUser();
  const { t } = useTranslation();
  const [loading, setLoading] = useListState<string>([]);

  // â”€â”€â”€ View â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  // â”€â”€â”€ Saldo & summary â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [saldoData, setSaldoData] = useState<SaldoData | null>(null);

  // â”€â”€â”€ Withdraw form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Form tarik dana dipindah ke komponen bersama WithdrawForm (lihat components/Withdraw)

  // â”€â”€â”€ Withdraw history â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [history, setHistory] = useState<WithdrawHistory[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [page, setPage] = useState(1);
  const [selectedWithdraw, setSelectedWithdraw] = useState<WithdrawHistory | null>(null);
  const [detailOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);

  const creatorId = user?.has_creator?.id;

  // â”€â”€â”€ Data fetching â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const getSaldoData = useCallback(
    async (id: number) => {
      setLoading.append("saldo");
      try {
        const res: any = await Get(`creator/${id}/saldo`, {});
        console.log("Saldo API response:", res);
        if (res) {
          // API bisa return langsung objek { status, creator_id, ... } atau { data: {...} }
          if (res.data) {
            setSaldoData(res.data);
          } else {
            setSaldoData(res);
          }
        }
      } catch (error) {
        console.error("Error fetching saldo data:", error);
      } finally {
        setLoading.filter((e) => e !== "saldo");
      }
    },
    [setLoading]
  );

  const getHistory = useCallback(() => {
    if (!user?.id) return;
    fetch<any, WithdrawHistory[]>({
      url: "withdraw",
      method: "GET",
      params: { user_id: user.id },
      before: () => setLoading.append("history"),
      success: (res: any) => {
        const data = Array.isArray(res) ? res : res?.data ?? [];
        setHistory(data.filter((e: WithdrawHistory) => e.user_id === user.id));
        setPage(1);
      },
      complete: () => setLoading.filter((e) => e !== "history"),
    });
  }, [user?.id, setLoading]);

  useEffect(() => {
    if (creatorId) getSaldoData(creatorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorId]);

  useEffect(() => {
    if (user?.id) {
      getHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // â”€â”€â”€ Derived values â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const availableBalance = saldoData?.total_saldo || 0;

  const filteredHistory = useMemo(() => {
    let data = [...history].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    if (categoryFilter !== "all") {
      data = data.filter((e) => getCategoryLabel(e).toLowerCase() === categoryFilter.toLowerCase());
    }

    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      data = data.filter((e) => new Date(e.created_at) >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      data = data.filter((e) => new Date(e.created_at) <= to);
    }

    return data;
  }, [history, categoryFilter, dateFrom, dateTo]);

  const paginatedHistory = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filteredHistory.slice(start, start + PER_PAGE);
  }, [filteredHistory, page]);

  const handleExport = () => {
    if (history.length === 0) {
      alert(t("withdraw.exportEmpty"));
      return;
    }
    try {
      const exportData = history.map((item, index) => ({
        No: index + 1,
        Tanggal: formatDate(item.created_at),
        Nominal: `Rp ${Number(item.amount || 0).toLocaleString("id-ID")}`,
        Bank: item.bank?.type_bank ?? "-",
        "No. Rekening": item.bank?.account_number ?? (item.bank_account != null ? String(item.bank_account) : "-"),
        Status: item.transaction_status_id != null ? getStatusText(item.transaction_status_id) : (item.status ?? "Pending"),
      }));
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Withdrawal History");
      const timestamp = new Date().toISOString().split("T")[0];
      XLSX.writeFile(wb, `withdrawal-history-${timestamp}.xlsx`);
    } catch (err) {
      console.error("Export error:", err);
      alert(t("withdraw.exportError"));
    }
  };

  const renderSaldoCard = () => (
    <WithdrawPreview
      availableBalance={availableBalance}
      saldoLoading={loading.includes("saldo")}
      saldoData={saldoData}
      actionLabel="Tarik Dana"
      actionIcon="down"
      actionHref="/dashboard/withdraw/form"
    />
  );

  const renderHistoryTable = () => (
    <Card radius="lg" withBorder p="xl">
      <Stack gap="lg">
        <Flex justify="space-between" align="center" wrap="wrap" gap="md">
          <Flex align="center" gap="md">
            <Title order={3}>History Withdraw</Title>
            <Button
              variant="filled"
              color="green"
              radius="md"
              size="sm"
              leftSection={<FontAwesomeIcon icon={faFileExcel} />}
              onClick={handleExport}
              disabled={history.length === 0}
            >
              {t("withdraw.export")}
            </Button>
          </Flex>

          {/* Filter bar */}
          <Flex align="center" gap="md" wrap="nowrap" style={{ overflowX: "auto" }}>
            <Select
              placeholder="Semua Kategori"
              data={[
                { value: "all", label: "Semua Kategori" },
                { value: "event", label: "Event" },
                { value: "merchandise", label: "Merchandise" },
                { value: "venue", label: "Venue" },
                { value: "talenta", label: "Talenta" },
              ]}
              value={categoryFilter}
              onChange={(val) => {
                setCategoryFilter(val || "all");
                setPage(1);
              }}
              style={{ width: 180, flexShrink: 0 }}
              size="sm"
            />
            <DateInput
              value={dateFrom}
              onChange={(val) => {
                setDateFrom(val);
                setPage(1);
              }}
              placeholder="Dari Tanggal"
              valueFormat="DD MMM YYYY"
              style={{ width: 180, flexShrink: 0 }}
              size="sm"
            />
            <DateInput
              value={dateTo}
              onChange={(val) => {
                setDateTo(val);
                setPage(1);
              }}
              placeholder="Sampai Tanggal"
              valueFormat="DD MMM YYYY"
              style={{ width: 180, flexShrink: 0 }}
              size="sm"
            />
            {(categoryFilter !== "all" || dateFrom || dateTo) && (
              <Button
                size="sm"
                variant="light"
                color="gray"
                radius="xl"
                onClick={() => {
                  setCategoryFilter("all");
                  setDateFrom(null);
                  setDateTo(null);
                  setPage(1);
                }}
              >
                Reset
              </Button>
            )}
          </Flex>
        </Flex>

        <Divider />

        {loading.includes("history") ? (
          <Flex justify="center" py="xl">
            <Loader />
          </Flex>
        ) : filteredHistory.length === 0 ? (
          <Alert radius={8} color="gray">
            Belum ada riwayat tarik dana
          </Alert>
        ) : (
          <>
            <ScrollArea
              key={`${page}-${categoryFilter}-${dateFrom?.toISOString() ?? ""}-${dateTo?.toISOString() ?? ""}`}
              type="always"
              h={348}
            >
              <Table highlightOnHover verticalSpacing="sm" stickyHeader stickyHeaderOffset={0} className="min-w-[800px]">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Tanggal</Table.Th>
                    <Table.Th>Kategori</Table.Th>
                    <Table.Th>Bank & Rekening Tujuan</Table.Th>
                    <Table.Th>Nominal</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th ta="center">Detail</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedHistory.map((e, i) => {
                    const withdrawDate = new Date(e.created_at);
                    const formattedDate = withdrawDate.toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    });
                    const bankName = e.bank?.type_bank ?? "Bank";
                    const accountNumber = e.bank?.account_number ?? (e.bank_account?.toString() ?? "-");
                    const accountName = e.bank?.account_name ?? e.name ?? "-";
                    const category = getCategoryLabel(e);

                    return (
                      <Table.Tr key={e.id ?? i}>
                        <Table.Td className="whitespace-nowrap">{formattedDate}</Table.Td>
                        <Table.Td className="whitespace-nowrap">
                          <Badge variant="light" color="gray" radius="sm">
                            {category}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Stack gap={0}>
                            <Text size="sm" fw={500}>
                              {bankName} ({accountNumber})
                            </Text>
                            <Text size="xs" c="dimmed">
                              Rekening a.n {accountName}
                            </Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td className="whitespace-nowrap">
                          <Text fw={600}>
                            <NumberFormatter value={e.amount} prefix="Rp " thousandSeparator="." decimalSeparator="," />
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={getStatusColor(e.transaction_status_id)} variant="light">
                            {getStatusText(e.transaction_status_id)}
                          </Badge>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Button
                            variant="subtle"
                            size="xs"
                            color="blue"
                            radius="xl"
                            aria-label="Detail"
                            leftSection={<FontAwesomeIcon icon={faEye} />}
                            onClick={() => {
                              setSelectedWithdraw(e);
                              openDetail();
                            }}
                          />
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </ScrollArea>

            <TablePagination
              page={page}
              onPageChange={setPage}
              total={filteredHistory.length}
              rowsPerPage={PER_PAGE}
              unit="riwayat"
              color="#0B387C"
            />
          </>
        )}
      </Stack>
    </Card>
  );

  const renderDetailModal = () => {
    const item = selectedWithdraw;
    const formattedDate = item
      ? new Date(item.created_at).toLocaleDateString("id-ID", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "-";
    const rows: { label: string; value: React.ReactNode }[] = item
      ? [
          { label: "Invoice", value: item.invoice_no || "—" },
          { label: "Tanggal", value: formattedDate },
          { label: "Kategori", value: getCategoryLabel(item) },
          {
            label: "Nominal",
            value: <NumberFormatter value={item.amount} prefix="Rp " thousandSeparator="." decimalSeparator="," />,
          },
          {
            label: "Status",
            value: (
              <Badge color={getStatusColor(item.transaction_status_id)} variant="light">
                {getStatusText(item.transaction_status_id)}
              </Badge>
            ),
          },
          { label: "Bank Tujuan", value: item.bank?.type_bank ?? "Bank" },
          {
            label: "Nomor Rekening",
            value: item.bank?.account_number ?? (item.bank_account?.toString() ?? "—"),
          },
          { label: "Rekening a.n", value: item.bank?.account_name ?? item.name ?? "—" },
        ]
      : [];

    return (
      <Modal opened={detailOpened} onClose={closeDetail} title="Detail Withdraw" centered radius="lg">
        <Stack gap="md">
          {rows.map((row) => (
            <Flex key={row.label} justify="space-between" align="center" gap="md">
              <Text size="sm" c="dimmed">
                {row.label}
              </Text>
              <Text size="sm" fw={600} ta="right">
                {row.value}
              </Text>
            </Flex>
          ))}
          <Divider />
          <Flex justify="flex-end">
            <Button variant="light" color="gray" onClick={closeDetail}>
              Tutup
            </Button>
          </Flex>
        </Stack>
      </Modal>
    );
  };

  return (
    <div className="p-[20px] md:p-[30px] text-black flex flex-col gap-[25px]">
      {renderSaldoCard()}
      {renderHistoryTable()}
      {renderDetailModal()}
    </div>
  );
};

export default WithDraw;
