import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoneyBillTransfer, faUniversity, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Get } from "@/utils/REST";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Card,
  Divider,
  Flex,
  Grid,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useListState } from "@mantine/hooks";
import useLoggedUser from "@/utils/useLoggedUser";
import { useSidebar } from "@/components/SidebarComponent";
import fetch from "@/utils/fetch";
import Cookies from "js-cookie";
import Link from "next/link";

interface Bank {
  id: number;
  name: string;
  account_number: string;
  account_holder: string;
  type_bank: string;
  account_name: string;
}

const formatRupiah = (amountVal: number | string) => {
  const num = Number(amountVal) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
};

type WithdrawType = "event" | "merchandise" | "venue";

interface SaldoData {
  status: boolean;
  creator_id?: number;
  total_event_transactions?: number;
  total_event_withdraws?: number;
  event_saldo?: number;
  total_order_product?: number;
  total_saldo?: number;
}

export interface SelectedWithdrawItem {
  type: WithdrawType;
  name: string | null;
}

interface WithdrawFormProps {
  onSuccess?: () => void;
  stickyFooter?: boolean;
  onEventBalanceChange?: (value: number | null, loading: boolean, selected: SelectedWithdrawItem | null) => void;
}

const WithdrawForm = ({ onSuccess, stickyFooter = false, onEventBalanceChange }: WithdrawFormProps) => {
  const user = useLoggedUser();
  const { collapse } = useSidebar();
  const [loading, setLoading] = useListState<string>([]);
  const creatorId = user?.has_creator?.id;
  const [saldoData, setSaldoData] = useState<SaldoData | null>(null);

  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [amount, setAmount] = useState<string>("");

  const [withdrawType, setWithdrawType] = useState<WithdrawType | null>(null);
  const [withdrawItems, setWithdrawItems] = useState<any[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [eventSlugs, setEventSlugs] = useState<Record<string, string>>({});
  const [eventBalance, setEventBalance] = useState<number | null>(null);
  const [eventWithdrawn, setEventWithdrawn] = useState<number | null>(null);
  const [eventBalanceLoading, setEventBalanceLoading] = useState(false);
  const eventBalanceRequestId = useRef(0);

  const availableBalance = saldoData?.total_saldo || 0;
  const isEventSelected = withdrawType === "event" && Boolean(selectedItemId);
  const isMerchandiseSelected = withdrawType === "merchandise";
  // Event terpilih: maks strict dari penjualan event itu sendiri (total_pendapatan - total_voucher,
  // mengikuti saldo event di my-event/[slug]). Merchandise: maks strict saldo merchandise
  // (total_order_product). Saat loading/gagal, maks = 0 (tidak fallback ke saldo global).
  const effectiveMax = isEventSelected
    ? eventBalance ?? 0
    : isMerchandiseSelected
      ? saldoData?.total_order_product || 0
      : availableBalance;

  // Item terpilih untuk preview: nama dari label dropdown (event/merchandise/venue).
  // Merchandise tidak memilih produk, jadi filternya langsung aktif berdasarkan jenisnya.
  const selectedFilter: SelectedWithdrawItem | null = useMemo(() => {
    if (!withdrawType) return null;
    if (withdrawType === "merchandise") return { type: withdrawType, name: null };
    if (!selectedItemId) return null;
    const item = withdrawItems.find((e) => String(e.value) === String(selectedItemId));
    const label = item?.label ? String(item.label) : null;
    return {
      type: withdrawType,
      name: label && !label.startsWith("ID ") ? label : null,
    };
  }, [withdrawType, selectedItemId, withdrawItems]);

  // Total Penarikan footer: awal 0; hanya terisi total_withdraw asli milik event terpilih.
  const displayTotalWithdrawn = isEventSelected ? eventWithdrawn ?? 0 : 0;

  const getSaldoData = useCallback(
    async (id: number) => {
      setLoading.append("saldo");
      try {
        const res: any = await Get(`creator/${id}/saldo`, {});
        if (res) {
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

  const getBanks = useCallback(() => {
    if (!user?.id) return;
    Get(`bank-by-user/${user.id}`, {})
      .then((res: any) => {
        const data: Bank[] = res?.data ?? [];
        setBanks(data);
        setSelectedBank((prev) => prev ?? data[0] ?? null);
      })
      .catch((err) => {
        console.error("fetch banks error:", err);
        notifications.show({ title: "Error", message: "Gagal mengambil data bank", color: "red" });
      });
  }, [user?.id]);

  useEffect(() => {
    if (creatorId) getSaldoData(creatorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorId]);

  useEffect(() => {
    if (user?.id) getBanks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (!withdrawType) {
      setWithdrawItems([]);
      setSelectedItemId(null);
      setEventSlugs({});
      return;
    }
    setItemsLoading(true);
    setSelectedItemId(null);

    const finish = (get: () => Promise<any>, pickName: (e: any) => string, pickSlug?: (e: any) => string | undefined) => {
      get()
        .then((res: any) => {
          const data = Array.isArray(res?.data) ? res.data : [];
          setWithdrawItems(
            data.map((e: any) => ({ value: String(e.id), label: pickName(e) || `ID ${e.id}` }))
          );
          if (pickSlug) {
            const slugMap: Record<string, string> = {};
            data.forEach((e: any) => {
              const slug = pickSlug(e);
              if (slug) slugMap[String(e.id)] = slug;
            });
            setEventSlugs(slugMap);
          } else {
            setEventSlugs({});
          }
        })
        .catch((err) => {
          console.error("fetch withdraw items error:", err);
          setWithdrawItems([]);
          setEventSlugs({});
        })
        .finally(() => setItemsLoading(false));
    };

    if (withdrawType === "event") {
      if (!creatorId) {
        setItemsLoading(false);
        return;
      }
      finish(
        () => Get(`event-by-creator/${creatorId}`, {}),
        (e) => e.name,
        (e) => e.slug ?? e.slug_url
      );
    } else if (withdrawType === "merchandise") {
      // Merchandise tidak memilih produk: tidak ada fetch daftar produk.
      setItemsLoading(false);
      setWithdrawItems([]);
      setEventSlugs({});
    } else if (withdrawType === "venue") {
      finish(
        () => Get(`creator-data/venue`, {}),
        (e) => e.name
      );
    }
  }, [withdrawType, creatorId]);

  // Ambil nilai penjualan event terpilih, sama seperti di my-event/[slug]:
  // GET event-view-list-by-slug/{slug} -> saldo event = total_pendapatan - total_voucher.
  useEffect(() => {
    if (!isEventSelected || !selectedItemId) {
      eventBalanceRequestId.current += 1;
      setEventBalance(null);
      setEventWithdrawn(null);
      setEventBalanceLoading(false);
      return;
    }
    const slug = eventSlugs[selectedItemId];
    if (!slug) {
      setEventBalance(0);
      setEventWithdrawn(0);
      setEventBalanceLoading(false);
      return;
    }
    const requestId = ++eventBalanceRequestId.current;
    setEventBalanceLoading(true);
    setEventBalance(null);
    setEventWithdrawn(null);
    Get(`event-view-list-by-slug/${slug}`, {})
      .then((res: any) => {
        if (requestId !== eventBalanceRequestId.current) return;
        const payload = res?.event_name ? res : res?.data ?? res;
        const balance = Math.max(
          0,
          (Number(payload?.total_pendapatan) || 0) - (Number(payload?.total_voucher) || 0)
        );
        setEventBalance(balance);
        setEventWithdrawn(Math.max(0, Number(payload?.total_withdraw) || 0));
      })
      .catch((err) => {
        if (requestId !== eventBalanceRequestId.current) return;
        console.error("fetch event sales error:", err);
        setEventBalance(0);
        setEventWithdrawn(0);
        notifications.show({ color: "red", message: "Gagal mengambil data penjualan event" });
      })
      .finally(() => {
        if (requestId !== eventBalanceRequestId.current) return;
        setEventBalanceLoading(false);
      });
  }, [isEventSelected, selectedItemId, eventSlugs]);

  useEffect(() => {
    onEventBalanceChange?.(
      isEventSelected ? eventBalance : null,
      isEventSelected ? eventBalanceLoading : false,
      selectedFilter
    );
  }, [isEventSelected, eventBalance, eventBalanceLoading, selectedFilter, onEventBalanceChange]);

  const itemSelectLabel =
    withdrawType === "event" ? "Pilih Event" : withdrawType === "merchandise" ? "Pilih Produk" : "Pilih Venue";

  const handleSubmitWithdraw = async () => {
    const parsedAmount = Number(String(amount).replace(/\D/g, ""));

    if (!user?.id) {
      notifications.show({ color: "red", message: "User tidak tersedia" });
      return;
    }
    if (!withdrawType) {
      notifications.show({ color: "red", message: "Pilih jenis withdraw terlebih dahulu" });
      return;
    }
    if (!selectedItemId && withdrawType !== "merchandise") {
      notifications.show({ color: "red", message: `Pilih ${itemSelectLabel.toLowerCase()} terlebih dahulu` });
      return;
    }
    if (!selectedBank) {
      notifications.show({ color: "red", message: "Pilih bank tujuan terlebih dahulu" });
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      notifications.show({ color: "red", message: "Masukkan nominal yang valid" });
      return;
    }
    if (parsedAmount < 10000) {
      notifications.show({ color: "red", message: "Minimal penarikan Rp 10.000" });
      return;
    }
    if (isEventSelected && eventBalanceLoading) {
      notifications.show({ color: "red", message: "Memuat data penjualan event, coba lagi sebentar" });
      return;
    }
    if (parsedAmount > effectiveMax) {
      notifications.show({ color: "red", message: `Saldo tidak cukup. Saldo tersedia: ${formatRupiah(effectiveMax)}` });
      return;
    }

    const authToken = Cookies.get("token") || process.env.NEXT_PUBLIC_API_TOKEN || "";

    await fetch<any, any>({
      url: "withdraw/store-creator",
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      data: {
        ...(withdrawType === "event" ? { event_id: Number(selectedItemId) } : {}),
        user_bank_id: selectedBank.id,
        amount: parsedAmount,
        name: selectedBank.account_name ?? "-",
        bank_account: selectedBank.account_number ?? "0",
        transaction_status_id: 1,
      },
      before: () => setLoading.append("submit"),
      success: () => {
        notifications.show({ color: "green", message: "Permintaan tarik dana dikirim" });
        setAmount("");
        setWithdrawType(null);
        setSelectedItemId(null);
        getSaldoData(creatorId ?? 0);
        onSuccess?.();
      },
      complete: () => setLoading.filter((e) => e !== "submit"),
      error: (err) => {
        notifications.show({
          color: "red",
          message: err?.response?.data?.error ?? err?.response?.data?.message ?? "Terjadi Kesalahan",
        });
      },
    });
  };

  const quickAmounts = [
    { label: "Rp100.000", value: "100000" },
    { label: "Rp500.000", value: "500000" },
    { label: "Rp1.000.000", value: "1000000" },
  ];

  const footerInner = (
    <Flex justify="space-between" align="center" wrap="wrap" gap="md">
      <Stack gap={2}>
        <Text size="sm" c="dimmed">
          Total Penarikan
        </Text>
        <Text fw={700} size="xl" c="red">
          {formatRupiah(displayTotalWithdrawn)}
        </Text>
      </Stack>
      <Flex gap="md">
        <Button
          radius="xl"
          size="md"
          variant="outline"
          color="gray"
          leftSection={<FontAwesomeIcon icon={faXmark} />}
          onClick={() => {
            setAmount("");
            setWithdrawType(null);
            setSelectedItemId(null);
            setEventBalance(null);
            setEventWithdrawn(null);
            setSelectedBank(banks[0] ?? null);
          }}
        >
          Batal
        </Button>
        <Button
          radius="xl"
          size="md"
          color="#0B387C"
          leftSection={<FontAwesomeIcon icon={faMoneyBillTransfer} />}
          loading={loading.includes("submit")}
          disabled={
            !withdrawType ||
            (!selectedItemId && withdrawType !== "merchandise") ||
            !Boolean(Number(amount)) ||
            !Boolean(selectedBank) ||
            Number(amount) > effectiveMax ||
            Number(amount) < 10000 ||
            effectiveMax <= 0 ||
            (isEventSelected && eventBalanceLoading)
          }
          onClick={handleSubmitWithdraw}
        >
          {isEventSelected && eventBalanceLoading ? "Memuat..." : effectiveMax <= 0 ? "Saldo Tidak Tersedia" : "Tarik Dana"}
        </Button>
      </Flex>
    </Flex>
  );

  return (
    <>
    <Card radius="lg" withBorder p="xl">
      <Stack gap="lg">
        <Title order={3}>Tarik Dana</Title>

        <Divider />

        <Grid gutter="xl">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack gap="lg">
              <div>
                <Text fw={600} size="sm" c="gray">
                  Jenis Withdraw
                </Text>
                <Select
                  placeholder="Pilih Jenis Withdraw"
                  data={[
                    { value: "event", label: "Event" },
                    { value: "merchandise", label: "Merchandise" },
                    { value: "venue", label: "Venue" },
                  ]}
                  value={withdrawType}
                  onChange={(val) => {
                    setWithdrawType((val as WithdrawType) || null);
                    setAmount("");
                  }}
                  mt="sm"
                />
              </div>

              {withdrawType && withdrawType !== "merchandise" && (
                <div>
                  <Text fw={600} size="sm" c="gray">
                    {itemSelectLabel}
                  </Text>
                  <Select
                    placeholder={itemsLoading ? "Memuat..." : itemSelectLabel}
                    disabled={itemsLoading || withdrawItems.length === 0}
                    data={withdrawItems}
                    value={selectedItemId}
                    onChange={(val) => {
                      setSelectedItemId(val);
                      setAmount("");
                    }}
                    searchable
                    mt="sm"
                  />
                  {!itemsLoading && withdrawItems.length === 0 && (
                    <Text size="xs" c="dimmed" mt="xs">
                      Belum ada data untuk jenis ini.
                    </Text>
                  )}
                </div>
              )}

              <Text fw={600} size="sm" c="gray">
                Tarik Dana ke
              </Text>

              {selectedBank ? (
                <Flex
                  align="center"
                  justify="space-between"
                  gap="lg"
                  wrap="wrap"
                  p="md"
                  style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff" }}
                >
                  <Flex align="center" gap="md">
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 10,
                        background: "#E6EEFB",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FontAwesomeIcon icon={faUniversity} className="text-primary-base text-lg" />
                    </div>
                    <Stack gap={2}>
                      <Text fw={600} size="sm">
                        Bank {selectedBank.type_bank}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {selectedBank.account_number}
                      </Text>
                      <Text size="xs" c="dimmed">
                        a.n {selectedBank.account_name}
                      </Text>
                    </Stack>
                  </Flex>
                  <Button
                    variant="subtle"
                    color="blue"
                    size="sm"
                    radius="xl"
                    onClick={() => setSelectedBank(null)}
                  >
                    Ganti Bank
                  </Button>
                </Flex>
              ) : (
                <Stack gap="sm">
                  <Select
                    placeholder="Pilih Bank"
                    data={banks.map((b) => ({
                      value: String(b.id),
                      label: `Bank ${b.type_bank} - ${b.account_number} (a.n ${b.account_name})`,
                    }))}
                    searchable
                    onChange={(val) => {
                      const bank = banks.find((b) => b.id.toString() === String(val));
                      setSelectedBank(bank || null);
                    }}
                  />
                  <Link href="/dashboard/bank?add=true" className="text-blue-600 text-sm font-medium hover:underline text-center">
                    + Tambah rekening baru
                  </Link>
                </Stack>
              )}

              <Card radius="md" p="md" bg="#F0F7FF" withBorder={false}>
                <Flex align="center" gap="sm">
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#0B387C",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Text c="white" size="xs" fw={700}>i</Text>
                  </div>
                  <Text size="xs" c="dimmed">
                    <span style={{ fontWeight: 600, color: "#0B387C" }}>Informasi Pencairan Dana:</span> Dana masuk dalam <span style={{ fontWeight: 600 }}>1 - 24 jam kerja</span> (tergantung waktu bank).
                  </Text>
                </Flex>
              </Card>
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack gap="lg">
              <Flex justify="space-between" align="center">
                <Text fw={600} size="sm" c="gray">
                  Nominal Tarik Dana
                </Text>
                <Text size="xs" c="dimmed">
                  {isEventSelected && eventBalanceLoading ? "Memuat penjualan event..." : `Maks: ${formatRupiah(effectiveMax)}`}
                </Text>
              </Flex>
              <TextInput
                placeholder="Rp0"
                size="lg"
                radius="md"
                disabled={isEventSelected && eventBalanceLoading}
                leftSection={<span className="text-sm text-gray-500 font-semibold">Rp</span>}
                value={Number(amount || 0).toLocaleString("id-ID")}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  const num = Number(value) || 0;
                  setAmount(num <= effectiveMax ? String(num) : String(effectiveMax));
                }}
              />
              <ScrollArea type="never" className="w-full">
                <Flex gap="sm" wrap="wrap">
                  {quickAmounts
                    .filter((item) => Number(item.value) <= effectiveMax)
                    .map((item) => (
                      <div
                        key={item.value}
                        onClick={() => setAmount(item.value)}
                        className={`cursor-pointer flex rounded-2xl items-center justify-center py-2 px-4 border ${
                          amount !== item.value
                            ? "text-gray-500 border-light-grey"
                            : "text-primary-dark border-primary-dark"
                        }`}
                      >
                        <Text size="sm" fw={500} className="whitespace-nowrap">
                          {item.label}
                        </Text>
                      </div>
                    ))}
                  {effectiveMax >= 10000 && (
                    <div
                      onClick={() => setAmount(String(effectiveMax))}
                      className={`cursor-pointer flex rounded-2xl items-center justify-center py-2 px-4 border ${
                        amount !== String(effectiveMax)
                          ? "text-gray-500 border-light-grey"
                          : "text-primary-dark border-primary-dark"
                      }`}
                    >
                      <Text size="sm" fw={500} className="whitespace-nowrap">
                        Tarik Semua
                      </Text>
                    </div>
                  )}
                </Flex>
              </ScrollArea>
            </Stack>
          </Grid.Col>
        </Grid>

        {!stickyFooter && (
          <>
            <Divider />
            {footerInner}
          </>
        )}
      </Stack>
    </Card>
    {stickyFooter && (
      <Box
        className={`fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-light-grey px-5 md:px-8 py-4 shadow-[0_-10px_20px_rgba(0,0,0,0.08)] transition-[left] duration-300 ease-in-out delay-150 ${collapse ? "md:left-[280px]" : "md:left-[65px]"}`}
      >
        {footerInner}
      </Box>
    )}
    </>
  );
};

export default WithdrawForm;
