import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown, faArrowLeft, faWallet } from "@fortawesome/free-solid-svg-icons";
import React from "react";
import {
  Button,
  Card,
  Flex,
  Grid,
  Loader,
  Stack,
  Text,
} from "@mantine/core";
import Link from "next/link";

const formatRupiah = (amountVal: number | string) => {
  const num = Number(amountVal) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
};

const PRIMARY = "#0B387C";
const PRIMARY_DARK = "#081F4B";

interface SaldoDataLike {
  total_event_transactions?: number;
  total_order_product?: number;
}

interface WithdrawPreviewProps {
  availableBalance: number;
  saldoLoading: boolean;
  saldoData: SaldoDataLike | null;
  actionLabel: string;
  actionIcon: "down" | "left";
  actionHref?: string;
  onActionClick?: () => void;
  eventBalanceOverride?: number | null;
  eventBalanceLoading?: boolean;
  selectedFilter?: { type: string; name: string | null } | null;
}

const WithdrawPreview = ({
  availableBalance,
  saldoLoading,
  saldoData,
  actionLabel,
  actionIcon,
  actionHref,
  onActionClick,
  eventBalanceOverride = null,
  eventBalanceLoading = false,
  selectedFilter = null,
}: WithdrawPreviewProps) => {
  const actionButton = (
    <Button
      radius="xl"
      size="md"
      color="white"
      style={{ background: "rgba(255,255,255,0.15)" }}
      leftSection={
        <FontAwesomeIcon icon={actionIcon === "down" ? faArrowDown : faArrowLeft} />
      }
      onClick={onActionClick}
    >
      {actionLabel}
    </Button>
  );

  // Saat item terfilter, kategori lain langsung 0 dan label kategori terpilih memakai namanya.
  const hasFilter = selectedFilter != null;
  const filteredTitle = (base: string, type: string) =>
    selectedFilter?.type === type && selectedFilter.name ? `${base} — ${selectedFilter.name}` : base;

  const summaryItems = [
    {
      title: filteredTitle("Total Event", "event"),
      value:
        selectedFilter?.type === "event"
          ? eventBalanceOverride ?? (saldoData?.total_event_transactions || 0)
          : hasFilter
            ? 0
            : saldoData?.total_event_transactions || 0,
    },
    {
      title: filteredTitle("Total Merchandise", "merchandise"),
      value: hasFilter && selectedFilter?.type !== "merchandise" ? 0 : saldoData?.total_order_product || 0,
    },
    {
      title: filteredTitle("Total Venue", "venue"),
      value: 0,
    },
    {
      title: "Total Talenta",
      value: 0,
    },
  ];

  return (
    <>
      <Card
        radius="lg"
        p={0}
        style={{
          background: `linear-gradient(135deg, ${PRIMARY_DARK}, ${PRIMARY})`,
          overflow: "hidden",
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="md" p="xl" px="2rem" py="1.75rem">
          <Stack gap={6}>
            <Flex align="center" gap="sm">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesomeIcon icon={faWallet} className="text-white text-lg" />
              </div>
              <Text c="white" fw={500} size="md" opacity={0.9}>
                Total Saldo
              </Text>
            </Flex>
            <Text c="white" fw={700} size="2.1rem">
              {saldoLoading ? (
                <Loader size="sm" color="white" />
              ) : (
                formatRupiah(availableBalance)
              )}
            </Text>
          </Stack>

          <Flex gap="md" wrap="wrap">
            {actionHref ? <Link href={actionHref}>{actionButton}</Link> : actionButton}
          </Flex>
        </Flex>
      </Card>

      <Card radius="lg" withBorder p="lg">
        <Grid gutter="md">
          {summaryItems.map((item, index) => (
            <Grid.Col key={item.title} span={{ base: 6, md: 6, lg: 3 }}>
              <Flex
                direction="column"
                gap={4}
                pl={index > 0 ? "md" : 0}
                style={index > 0 ? { borderLeft: "1px solid #e5e7eb" } : undefined}
              >
                <Text size="xs" c="dimmed" fw={500} lineClamp={1} title={item.title}>
                  {item.title}
                </Text>
                <Text fw={700} size="xl">
                  {index === 0 && eventBalanceLoading ? <Loader size="sm" /> : formatRupiah(item.value)}
                </Text>
              </Flex>
            </Grid.Col>
          ))}
        </Grid>
      </Card>
    </>
  );
};

export default WithdrawPreview;
