import React, { useCallback, useEffect, useState } from "react";
import { Get } from "@/utils/REST";
import { useListState } from "@mantine/hooks";
import useLoggedUser from "@/utils/useLoggedUser";
import { useRouter } from "next/router";
import WithdrawForm from "@/components/Withdraw/WithdrawForm";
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

const WithdrawFormPage = () => {
  const user = useLoggedUser();
  const router = useRouter();
  const [loading, setLoading] = useListState<string>([]);
  const [saldoData, setSaldoData] = useState<SaldoData | null>(null);
  const [eventBalance, setEventBalance] = useState<number | null>(null);
  const [eventBalanceLoading, setEventBalanceLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<{ type: string; name: string | null } | null>(null);

  const handleEventBalanceChange = useCallback(
    (value: number | null, loading: boolean, selected: { type: string; name: string | null } | null) => {
      setEventBalance(value);
      setEventBalanceLoading(loading);
      setSelectedFilter(selected);
    },
    []
  );

  const creatorId = user?.has_creator?.id;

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

  useEffect(() => {
    if (creatorId) getSaldoData(creatorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creatorId]);

  const availableBalance = saldoData?.total_saldo || 0;

  return (
    <div className="p-[20px] md:p-[30px] pb-[170px] md:pb-[120px] text-black flex flex-col gap-[25px]">
      <WithdrawPreview
        availableBalance={availableBalance}
        saldoLoading={loading.includes("saldo")}
        saldoData={saldoData}
        actionLabel="History Withdraw"
        actionIcon="left"
        actionHref="/dashboard/withdraw"
        eventBalanceOverride={eventBalance}
        eventBalanceLoading={eventBalanceLoading}
        selectedFilter={selectedFilter}
      />
      <WithdrawForm
        onSuccess={() => router.push("/dashboard/withdraw")}
        stickyFooter
        onEventBalanceChange={handleEventBalanceChange}
      />
    </div>
  );
};

export default WithdrawFormPage;
