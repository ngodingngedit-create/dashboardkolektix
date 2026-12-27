import { Get } from '@/utils/REST';
import { useEffect, useState } from 'react';
import { faArrowLeft, faPlus, faStar } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Button from '@/components/Button';
import TalentaCard from '@/components/Card/TalentaCard';
import EventCardLoading from '@/components/Card/EventCard/loading';
import { toast, ToastContainer } from 'react-toastify';
import { useRouter } from 'next/router';
import 'react-toastify/dist/ReactToastify.css';
import React from 'react';
import { Text } from '@mantine/core';
import useLoggedUser from '@/utils/useLoggedUser';
import { useTranslation } from 'react-i18next';
import resolveAssetUrl from '@/utils/resolveAssetUrl';

type TalentCategoryList = {
  id: number;
  name: string;
  description: string;
};

type TalentListItem = {
  id?: number;
  slug_url?: string;
  slug?: string;
  user_id?: number;
  name?: string;
  email?: string;
  phone?: string;
  image?: string | null;
  image_url?: string | null;
  banners?: Array<{
    image?: string | null;
    mobile_image?: string | null;
    is_primary?: boolean | number;
    is_active?: boolean | number;
    sort_order?: number;
  }>;
  location?: string;
  talenta_category_id?: number;
  category?: { name?: string } | null;
  talenta_category?: { name?: string } | null;
  skills?: Array<{ id?: number; name?: string } | number | string>;
  expected_salary?: number | string;
  expected_salary_min?: number | string;
  expected_salary_max?: number | string;
  salary_status?: string;
  experience_year?: number;
  is_available?: boolean | number;
  is_verified?: boolean | number;
  is_featured?: boolean | number;
};

const TalentaList = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useLoggedUser();

  const [talents, setTalents] = useState<TalentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<TalentCategoryList[]>([]);

  const getDropdownMaster = () => {
    Get('talentas/dropdown-master', {})
      .then((res: any) => {
        if (res.data) {
          if (res.data.categories) setCategory(res.data.categories);
        }
      })
      .catch((err: any) => {
        console.log(err);
      });
  };

  const getTalents = async (userId: number) => {
    setLoading(true);
    try {
      const res: any = await Get('talenta', { user_id: userId });
      const raw = res?.data ?? res;
      const list: TalentListItem[] = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : raw
        ? [raw]
        : [];

      // Respons list tidak selalu menyertakan banners — ambil dari detail tiap talenta.
      const settled = await Promise.allSettled(
        list.map(async (item) => {
          const slug = item.slug_url || item.slug || item.id;
          if (!slug) return item;
          try {
            const detail: any = await Get(`talenta/${slug}`, {});
            const talent = Array.isArray(detail?.data) ? detail.data[0] : detail?.data ?? detail;
            if (!talent) return item;
            return {
              ...item,
              banners: talent.banners ?? item.banners,
              image: talent.image ?? item.image,
              image_url: talent.image_url ?? item.image_url,
            };
          } catch {
            return item;
          }
        })
      );
      setTalents(settled.map((r, idx) => (r.status === 'fulfilled' ? r.value : list[idx])));
    } catch (err: any) {
      console.log(err);
      toast.error(t('talenta.toast.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      getTalents(user.id);
      getDropdownMaster();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const getSlug = (item: TalentListItem) => item.slug_url || item.slug || item.id;

  const getCategoryName = (item: TalentListItem) =>
    item.category?.name ||
    item.talenta_category?.name ||
    category.find((c) => c.id === item.talenta_category_id)?.name ||
    '-';

  const getTalentAvatar = (item: TalentListItem) => resolveAssetUrl(item.image_url || item.image);

  const getTalentBanner = (item: TalentListItem) => {
    const banners = item.banners ?? [];
    const isTruthy = (v?: boolean | number) => v === true || v === 1;
    const imgOf = (b: NonNullable<TalentListItem['banners']>[number]) => b.image || b.mobile_image;
    const primaryActive = banners.find(
      (b) => isTruthy(b.is_primary) && (b.is_active === undefined || isTruthy(b.is_active)) && imgOf(b)
    );
    const primary = banners.find((b) => isTruthy(b.is_primary) && imgOf(b));
    const first = banners.find((b) => imgOf(b));
    const chosen = primaryActive || primary || first;
    return chosen ? resolveAssetUrl(imgOf(chosen)) : '';
  };

  const getSalaryLabel = (item: TalentListItem) => {
    const period = item.salary_status ? t(`talenta.salary.${item.salary_status}`) : '';
    if (item.expected_salary_min || item.expected_salary_max) {
      const min = Number(item.expected_salary_min || 0).toLocaleString('id-ID');
      const max = Number(item.expected_salary_max || 0).toLocaleString('id-ID');
      return `Rp ${min} – ${max}${period ? ` / ${period}` : ''}`;
    }
    return `Rp ${Number(item.expected_salary || 0).toLocaleString('id-ID')}${period ? ` / ${period}` : ''}`;
  };

  return (
    <>
      <div className="w-full min-h-screen bg-slate-50/50 pb-32">
        <div className="w-full pt-8 px-4 sm:px-6 md:px-8 text-dark mb-10">
          {/* Header Section */}
          <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="flex h-10 w-10 items-center justify-center shrink-0 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{t('talenta.title')}</h1>
                <p className="text-sm text-gray-500 mt-1">{t('talenta.subtitle')}</p>
              </div>
            </div>
            <Button
              label={t('talenta.addTalent')}
              color="primary"
              startIcon={faPlus}
              className="px-6 h-10"
              onClick={() => router.push('/dashboard/talenta/create')}
            />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 content-center md:justify-items-start justify-items-center gap-x-6 gap-y-10 my-5">
              <EventCardLoading />
              <EventCardLoading />
              <EventCardLoading />
              <EventCardLoading />
            </div>
          ) : talents.length === 0 ? (
            <div className="border border-primary-light-200 flex flex-col items-center justify-center min-h-[50vh] rounded-md gap-3 text-center text-dark bg-white">
              <FontAwesomeIcon icon={faStar} style={{ width: 36, height: 36, color: '#adb5bd' }} />
              <Text size="sm" c="dimmed" fw={500} className="px-10">
                {t('talenta.listEmpty')}
              </Text>
              <Button
                label={t('talenta.addTalent')}
                color="primary"
                startIcon={faPlus}
                className="px-6 h-10 mt-3"
                onClick={() => router.push('/dashboard/talenta/create')}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 content-center md:justify-items-start justify-items-center gap-x-6 gap-y-10 my-5">
              {talents.map((item, idx) => {
                const slug = getSlug(item);
                return (
                  <TalentaCard
                    key={item.id ?? idx}
                    slug={slug ? String(slug) : undefined}
                    title={item.name}
                    bannerImg={getTalentBanner(item)}
                    avatarImg={getTalentAvatar(item)}
                    location={item.location}
                    category={getCategoryName(item)}
                    salaryLabel={getSalaryLabel(item)}
                    isAvailable={item.is_available === true || item.is_available === 1}
                    isVerified={item.is_verified === true || item.is_verified === 1}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default TalentaList;
