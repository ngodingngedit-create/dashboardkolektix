import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { Get } from "@/utils/REST";
import useLoggedUser from "@/utils/useLoggedUser";
import {
  AspectRatio,
  Badge,
  Box,
  Card,
  Divider,
  Flex,
  Image,
  Loader,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import { Icon } from "@iconify/react/dist/iconify.js";

// Helper function untuk parse harga (sama seperti dashboard/merch/[slug])
const parsePrice = (price: any): number => {
  if (!price && price !== 0) return 0;
  if (typeof price === "number") return price;

  const priceStr = String(price).trim();

  if (priceStr.includes(".") && !priceStr.includes(",")) {
    const parts = priceStr.split(".");
    if (parts.length === 2) {
      if (parts[1].length >= 6) {
        return parseFloat(parts[0]);
      }
      return parseFloat(priceStr);
    }
  }

  if (priceStr.includes(".") && priceStr.match(/\./g)?.length === 1) {
    const withoutDots = priceStr.replace(/\./g, "");
    const parsed = parseFloat(withoutDots);
    return isNaN(parsed) ? 0 : parsed;
  }

  if (priceStr.includes(",")) {
    const withoutDots = priceStr.replace(/\./g, "");
    const withDotDecimal = withoutDots.replace(",", ".");
    const parsed = parseFloat(withDotDecimal);
    return isNaN(parsed) ? 0 : parsed;
  }

  const parsed = parseFloat(priceStr);
  return isNaN(parsed) ? 0 : parsed;
};

// Helper function untuk format rupiah (sama seperti dashboard/merch/[slug])
const formatRupiah = (value: number | string): string => {
  const numValue = typeof value === "string" ? parsePrice(value) : value;

  if (isNaN(numValue) || numValue === 0) {
    return "Rp 0";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numValue);
};

const StockReportDetail = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useLoggedUser();

  const slug = typeof router.query.slug === "string" ? router.query.slug : null;
  const variantId =
    typeof router.query.variant_id === "string" ? router.query.variant_id : null;

  const [data, setData] = useState<any>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [variantHistory, setVariantHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const creatorId = user?.has_creator?.id;

  const backHref = slug
    ? `/dashboard/stockmanagement/report?product=${slug}`
    : "/dashboard/stockmanagement/report";

  // Ambil detail produk — API yang sama seperti dashboard/merch/[slug]
  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      setLoadingProduct(true);
      try {
        const res: any = await Get(`product/${slug}`, {});
        setData(res?.data ?? null);
      } catch (err) {
        console.error("Error fetching product detail for stock report:", err);
        setData(null);
      } finally {
        setLoadingProduct(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const variants: any[] = useMemo(
    () => data?.productVarian || data?.product_varian || [],
    [data]
  );

  const selectedVariant = useMemo(
    () =>
      variantId
        ? variants.find((v: any) => String(v.id) === String(variantId))
        : undefined,
    [variants, variantId]
  );

  // Ambil riwayat stock varian terpilih — endpoint yang sama seperti merch `fetchVariantHistory`,
  // tetap di-scope creator yang login (tidak percaya variant_id dari URL mentah-mentah)
  useEffect(() => {
    if (!router.isReady || !data?.id || !creatorId) return;

    if (!variantId) {
      setVariantHistory([]);
      setLoadingHistory(false);
      return;
    }

    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const res: any = await Get("stock-bycreator", {
          creator_id: creatorId,
          product_id: data.id,
          per_page: 50,
        });
        const histories = res?.data?.data || res?.data || [];
        setVariantHistory(
          Array.isArray(histories)
            ? histories
                .filter((history: any) => {
                  const historyVariantId =
                    history.product_varian_id || history.variant_id;
                  return String(historyVariantId) === String(variantId);
                })
                .sort(
                  (a: any, b: any) =>
                    new Date(b.created_at || b.date || 0).getTime() -
                    new Date(a.created_at || a.date || 0).getTime()
                )
            : []
        );
      } catch (err) {
        console.error("Failed to fetch variant history:", err);
        setVariantHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [router.isReady, data?.id, creatorId, variantId]);

  const imageList = data?.product_image || [];
  const productPrice = data ? parsePrice(data.price) : 0;
  const variantName =
    selectedVariant?.varian_name ||
    selectedVariant?.name ||
    selectedVariant?.variant_name ||
    "-";
  const isLoading = loadingProduct || loadingHistory;

  const renderHistory = () => {
    if (isLoading) {
      return (
        <Flex align="center" justify="center" gap="sm" py="xl">
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            {t("stock.loadingHistory")}
          </Text>
        </Flex>
      );
    }

    if (!data || !selectedVariant || variantHistory.length === 0) {
      return (
        <Text ta="center" c="dimmed" py="xl">
          {t("stock.noVariantHistory")}
        </Text>
      );
    }

    return (
      <Box style={{ maxHeight: 600, overflowY: "auto", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ backgroundColor: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
              <th style={{ padding: "8px", textAlign: "center", width: 50 }}>
                {t("event.noLabel")}
              </th>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("stock.colDate")}</th>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("stock.colReference")}</th>
              <th style={{ padding: "8px", textAlign: "center" }}>{t("stock.colChange")}</th>
              <th style={{ padding: "8px", textAlign: "left" }}>{t("stock.colNotes")}</th>
            </tr>
          </thead>
          <tbody>
            {variantHistory.map((h: any, i: number) => {
              const qty = h.qty ?? h.quantity ?? 0;
              const status = h.stock_status_id || h.stock_status?.id;
              const isAdd = status === 2;
              const isReduce = status === 3;
              const color = isAdd ? "green" : isReduce ? "red" : "gray";
              const sign = isAdd ? "+" : isReduce ? "-" : "";
              const historyDate = h.created_at || h.date;

              return (
                <tr key={h.id ?? i} style={{ borderBottom: "1px solid #dee2e6" }}>
                  <td style={{ padding: "8px", textAlign: "center" }}>{i + 1}</td>
                  <td style={{ padding: "8px" }}>
                    {historyDate ? moment(historyDate).format("DD MMM YYYY HH:mm") : "-"}
                  </td>
                  <td style={{ padding: "8px" }}>
                    <Badge
                      variant="light"
                      color="blue"
                      size="sm"
                      styles={{ label: { textTransform: "none" } }}
                    >
                      {h.reference_type || h.stock_status?.name || h.status?.name || "-"}
                    </Badge>
                  </td>
                  <td style={{ padding: "8px", textAlign: "center" }}>
                    <Text fw={600} c={color}>
                      {sign}
                      {qty}
                    </Text>
                  </td>
                  <td style={{ padding: "8px" }}>
                    <Text size="xs" c="dimmed" lineClamp={2}>
                      {h.notes || h.note || "-"}
                    </Text>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>
    );
  };

  return (
    <>
      <Head>
        <title>
          {t("stock.reportTitle")} | Dashboard
        </title>
      </Head>

      <div className="px-4 pb-4 pt-2 md:px-6 md:pb-6 md:pt-3 bg-gray-50/50 min-h-screen">
        <Card p={30}>
          <Stack gap={30}>
            {/* Header Produk (meniru dashboard/merch/[slug], tanpa statistik & QR) */}
            <Flex gap={30} align="start">
              <AspectRatio ratio={1} maw={220} w="100%">
                <Image
                  radius={10}
                  src={imageList?.[0]?.image_url}
                  bg="gray.1"
                  alt={data?.product_name || "produk"}
                  style={{ objectFit: "cover", height: "100%", width: "100%" }}
                />
              </AspectRatio>

              <Stack gap={0} flex={1}>
                <Flex gap={10} align="center">
                  <button
                    type="button"
                    onClick={() => router.push(backHref)}
                    aria-label={t("stock.reportTitle")}
                    className="w-10 h-10 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm flex items-center justify-center shrink-0"
                  >
                    <Icon icon="ph:arrow-left-bold" width={18} />
                  </button>
                  <Title size="h2" style={{ fontSize: "24px" }}>
                    {data?.product_name || "-"}
                  </Title>
                </Flex>
                <Text size="xs" c="gray" mt={4}>
                  {data?.created_at
                    ? t("merchDetail.createdOn", {
                        date: moment(data.created_at).format("DD MMMM YYYY"),
                      })
                    : "-"}
                </Text>
                <Flex gap={8} align="center" mt={4}>
                  <Text fw={600} size="md">
                    {formatRupiah(productPrice)}
                  </Text>
                  <Divider orientation="vertical" mx={10} />
                  <Icon icon="solar:star-bold" className="text-yellow-500 text-[16px]" />
                  <Text fw={500} size="sm">
                    {data?.average_star ? parseFloat(data.average_star).toFixed(1) : "0.0"}
                  </Text>
                </Flex>

                <Stack gap={4} mt={10}>
                  <Text size="sm" fw={600} c="gray.7">
                    {t("merchDetail.variant")}: {variantName}
                  </Text>
                  {selectedVariant?.sku && (
                    <Flex gap={6} align="center">
                      <Text size="xs" fw={500} c="gray.7">
                        SKU
                      </Text>
                      <Badge
                        variant="light"
                        color="gray"
                        size="sm"
                        styles={{
                          label: { textTransform: "none", fontFamily: "monospace" },
                        }}
                      >
                        {selectedVariant.sku}
                      </Badge>
                    </Flex>
                  )}
                </Stack>
              </Stack>
            </Flex>

            {/* Hanya tab Riwayat Stock — tidak ada tab Transaksi seperti di merch/{slug} */}
            <Tabs defaultValue="stock">
              <Tabs.List>
                <Tabs.Tab value="stock" leftSection={<Icon icon="solar:box-bold" width={16} />}>
                  {t("merchDetail.stockReport")}
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="stock">
                <Box mt={16}>
                  <Title order={5} mt="md">
                    {t("stock.latestHistory")}
                  </Title>
                  {renderHistory()}
                </Box>
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Card>
      </div>
    </>
  );
};

export default StockReportDetail;
