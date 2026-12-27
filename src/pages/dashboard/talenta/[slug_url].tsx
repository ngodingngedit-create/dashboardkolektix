import { Skeleton } from '@mantine/core';
import { useRouter } from 'next/router';
import React from 'react';
import TalentaForm from '@/components/TalentaForm';

export default function TalentaDetail() {
  const router = useRouter();

  if (!router.isReady || !router.query.slug_url) {
    return (
      <div className="w-full min-h-screen bg-slate-50/50 px-4 sm:px-6 md:px-8 pt-8">
        <Skeleton height={40} width="40%" radius="sm" mb="md" />
        <Skeleton height={300} radius="md" />
      </div>
    );
  }

  return (
    <TalentaForm
      mode="update"
      slugUrl={String(router.query.slug_url)}
      startInEditMode={router.query.edit === '1'}
    />
  );
}
