import { Icon } from "@iconify/react/dist/iconify.js";
import {
    Accordion,
    Alert,
    Anchor,
    AspectRatio,
    Badge,
    Button,
    Card,
    Flex,
    Image,
    NumberFormatter,
    Pill,
    PillGroup,
    SimpleGrid,
    Skeleton,
    Stack,
    Tabs,
    Text,
    Title,
} from "@mantine/core";
import { Carousel } from '@mantine/carousel';
import { VenueCategory, VenueFacility, VenueListResponse } from './type';
import { useEffect, useState } from "react";
import { useListState, useMediaQuery } from "@mantine/hooks";
import { useRouter } from "next/router";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import moment from "moment";
import fetch from "@/utils/fetch";

const formatDate = (value?: string | null) => {
    if (!value) return '-';
    const parsed = moment(value);
    return parsed.isValid() ? parsed.format('DD MMMM YYYY') : '-';
};

const formatTime = (value?: string | null) => {
    if (!value) return '-';
    return /^\d{2}:\d{2}/.test(value) ? value.slice(0, 5) : value;
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const isHttpUrl = (value: unknown): value is string =>
    typeof value === 'string' && /^https?:\/\//i.test(value.trim());

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <Stack gap={2}>
        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>{label}</Text>
        {typeof children === 'string' || typeof children === 'number' ? (
            <Text size="sm" fw={500}>{children || '-'}</Text>
        ) : (
            children
        )}
    </Stack>
);

const TintCard = ({ children }: { children: React.ReactNode }) => (
    <Card radius="lg" p="md" className="border-none shadow-none" style={{ backgroundColor: '#f8f9fb' }}>
        {children}
    </Card>
);

const TabPanelBox = ({ children }: { children: React.ReactNode }) => (
    <Card withBorder radius="lg" p="lg" className="shadow-none">
        {children}
    </Card>
);

const IconChip = ({ icon }: { icon: string }) => (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light-100 text-primary-base">
        <Icon icon={icon} className="text-[18px]" />
    </div>
);

const EmptyText = ({ children }: { children: string }) => (
    <Text size="sm" c="dimmed" ta="center" py="md">{children}</Text>
);

const Rupiah = ({ value }: { value?: number | string | null }) => {
    const amount = Number(value ?? 0);
    if (!value || Number.isNaN(amount)) return <Text size="sm" fw={500}>-</Text>;
    return (
        <Text size="sm" fw={600} component="span">
            <NumberFormatter
                prefix="Rp "
                value={amount}
                thousandSeparator="."
                decimalSeparator=","
            />
        </Text>
    );
};

export default function VenueDetailPage() {
    const { t } = useTranslation();
    const router = useRouter();
    const { id } = router.query;
    const [loading, setLoading] = useListState<string>();
    const [category, setCategory] = useState<VenueCategory[]>([]);
    const [facility, setFacility] = useState<VenueFacility[]>([]);
    const [venue, setVenue] = useState<VenueListResponse>();
    const [venueFacilities, setVenueFacilities] = useState<any[]>([]);
    const [activeSlide, setActiveSlide] = useState(0);
    const isMobile = useMediaQuery('(max-width: 48em)');

    useEffect(() => {
        if (id) getData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const getData = async () => {
        if (loading.includes('getdata')) return;
        setLoading.append('getdata');

        await fetch<any, VenueListResponse>({
            url: 'creator-data/venue/' + id,
            method: 'GET',
            success: (data) => {
                if (data?.data) {
                    setVenue(data.data);
                    setVenueFacilities(asArray<any>((data as any).dataFacilities));
                }
            },
            error: () => router.push('/dashboard/venue'),
            complete: () => setLoading.filter(e => e != 'getdata'),
        });

        await fetch<any, VenueCategory[]>({
            url: 'venue-category',
            method: 'GET',
            success: ({ data }) => data && setCategory(data),
        });
        await fetch<any, VenueFacility[]>({
            url: 'venue-facility',
            method: 'GET',
            success: ({ data }) => data && setFacility(data),
        });
    };

    const v: any = venue ?? {};

    const gallery: string[] = asArray<any>(v.venue_gallery)
        .map((g) => (typeof g === 'string' ? g : g?.image_url))
        .filter(Boolean);
    if (gallery.length === 0 && typeof v.image_url === 'string' && v.image_url) gallery.push(v.image_url);
    if (gallery.length === 0 && typeof v.image === 'string' && v.image) gallery.push(v.image);

    const categoryName =
        v.has_venue_category?.name ||
        category.find(e => e.id == v.venue_category_id)?.name;

    const selectedFacilityIds = asArray<any>(v.venue_facility_id).map(e => Number(e));
    const facilitySources = [
        ...asArray<any>(v.venue_facilities),
        ...venueFacilities,
        ...facility.filter(f => selectedFacilityIds.includes(f.facility_id)),
    ];
    const selectedFacilities = facilitySources.filter((f: any, i: number, arr: any[]) => {
        const name = (f?.facility_name || f?.name || '').trim().toLowerCase();
        return name && arr.findIndex(x => (x?.facility_name || x?.name || '').trim().toLowerCase() === name) === i;
    });

    const areas: any[] = asArray<any>(v.areas).length > 0 ? asArray<any>(v.areas) : asArray<any>(v.venue_areas);
    const prices: any[] = [
        ...asArray<any>(v.prices),
        ...asArray<any>(v.venue_prices),
        ...asArray<any>(v.custom_prices),
    ];
    const schedule: any = v.schedule ?? v.has_venue_schedule ?? {};
    const operatingHours: any[] = asArray<any>(v.operating_hours).length > 0
        ? asArray<any>(v.operating_hours)
        : asArray<any>(v.operatingHours);
    const blockedDates: any[] = asArray<any>(v.blocked_dates);
    const rules: any[] = [...asArray<any>(v.rules)].sort((a, b) => (a?.sort_order ?? 0) - (b?.sort_order ?? 0));
    const faqs: any[] = asArray<any>(v.faqs);
    const bookings: any[] = asArray<any>(v.has_booking_venue).length > 0
        ? asArray<any>(v.has_booking_venue)
        : asArray<any>(v.has_booked_venue);

    const resolvePriceAreaName = (price: any) => {
        const byIndex = Number(price?.venue_area_index);
        if (price?.venue_area_index != null && !Number.isNaN(byIndex) && areas[byIndex]) {
            return areas[byIndex]?.name;
        }
        const byId = Number(price?.venue_area_id ?? price?.venue_area_index);
        return areas.find(a => a?.id == byId)?.name || price?.area_name || '-';
    };

    const mapsUrl = isHttpUrl(v.location) ? v.location.trim() : null;

    if (loading.includes('getdata') && !venue) {
        return (
            <Card p={30}>
                <Stack gap={30}>
                    <Flex justify="space-between" gap={{ base: 20, md: 30 }} wrap="wrap">
                        <Stack gap={8}>
                            <Skeleton height={28} width={280} radius="sm" />
                            <Skeleton height={12} width={160} radius="sm" />
                            <Skeleton height={30} width={200} radius="xl" />
                        </Stack>
                        <Skeleton height={140} width={500} radius={10} />
                    </Flex>
                    <Skeleton height={200} radius={10} />
                    <Skeleton height={120} radius={10} />
                </Stack>
            </Card>
        );
    }

    if (!venue) {
        return (
            <Card p={30}>
                <Alert radius={10} color="red" icon={<Icon icon="uiw:information-o" />}>
                    {t('venue.emptyTitle')}
                </Alert>
            </Card>
        );
    }

    return (
        <Card p={30}>
            <Stack gap={30}>
                {/* Header */}
                <Flex justify="space-between" align="flex-start" gap={30} wrap="wrap">
                    <Flex align="center" gap={15} flex={1} style={{ minWidth: 0 }}>
                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/venue')}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light-100 text-primary-base hover:bg-primary-light-200 transition-all shrink-0"
                        >
                            <Icon icon="ph:arrow-left-bold" />
                        </button>
                        <Stack gap={0}>
                            <Flex align="center" gap={10} wrap="wrap">
                                <Title size="h2">{v.name || '-'}</Title>
                                {v.status && (
                                    <Badge variant="light" color={String(v.status).toLowerCase() === 'active' ? 'green' : 'gray'} className="capitalize">
                                        {v.status}
                                    </Badge>
                                )}
                            </Flex>
                            <Text size="sm" c="gray">{categoryName || '-'}</Text>
                            {selectedFacilities.length > 0 && (
                                <PillGroup mt={10}>
                                    {selectedFacilities.map((f: any, i: number) => (
                                        <Pill key={i}>{f.facility_name || f.name}</Pill>
                                    ))}
                                </PillGroup>
                            )}
                        </Stack>
                    </Flex>
                    <Flex gap={10} align="center" wrap="wrap" pt={6}>
                        <Button w="fit-content" component={Link} href={`/dashboard/venue/edit/${id}`} size="sm" radius="xl" variant="filled" color="#194e9e">
                            {t('venue.editTitle')}
                        </Button>
                        {v.slug && (
                            <Button
                                w="fit-content"
                                size="sm"
                                radius="xl"
                                variant="light"
                                leftSection={<Icon icon="proicons:open" />}
                                onClick={() => window.open(`/venue/${v.slug}`, '_blank', 'noopener,noreferrer')}
                            >
                                {t('venue.openPublicPage')}
                            </Button>
                        )}
                    </Flex>
                </Flex>

                {/* Gallery */}
                {gallery.length > 1 ? (
                    <div className="w-full mx-auto" style={{ maxWidth: gallery.length > 2 ? 1040 : 600 }}>
                        <Carousel
                            withIndicators
                            withControls
                            loop
                            controlSize={32}
                            slideSize={gallery.length > 2 ? (isMobile ? '85%' : '60%') : '100%'}
                            slideGap={gallery.length > 2 ? 'md' : 0}
                            align={gallery.length > 2 ? 'center' : 'start'}
                            onSlideChange={setActiveSlide}
                        >
                            {gallery.map((src, i) => (
                                <Carousel.Slide key={i}>
                                    <div
                                        className="transition-opacity duration-300"
                                        style={{ opacity: gallery.length > 2 && activeSlide !== i ? 0.45 : 1 }}
                                    >
                                        <AspectRatio ratio={16 / 9}>
                                            <Image src={src} alt={v.name ? `${v.name} - ${i + 1}` : `Venue ${i + 1}`} radius="lg" />
                                        </AspectRatio>
                                    </div>
                                </Carousel.Slide>
                            ))}
                        </Carousel>
                    </div>
                ) : gallery.length === 1 ? (
                    <div className="w-full mx-auto" style={{ maxWidth: 600 }}>
                        <AspectRatio ratio={16 / 9}>
                            <Image src={gallery[0]} alt={v.name || 'Venue'} radius="lg" />
                        </AspectRatio>
                    </div>
                ) : (
                    <div className="w-full mx-auto" style={{ maxWidth: 600 }}>
                        <AspectRatio ratio={16 / 9}>
                            <Image src="https://placehold.co/600x400?text=No+Image" alt={v.name || 'Venue'} radius="lg" />
                        </AspectRatio>
                    </div>
                )}

                {/* Informasi venue */}
                <Stack gap={15}>
                    <Flex gap={10} align="center">
                        <IconChip icon="uiw:information" />
                        <Text size="lg" fw={600}>{t('venue.info')}</Text>
                    </Flex>
                    <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{v.description || '-'}</Text>
                    <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing={15}>
                        <Field label={t('venue.category')}>{categoryName || '-'}</Field>
                        <Field label={t('venue.region')}>{v.location_name || v.location || '-'}</Field>
                        <Field label={t('venue.status')}>{v.status || '-'}</Field>
                    </SimpleGrid>
                </Stack>

                {/* Tabs: mirror tab di halaman Edit */}
                <Tabs defaultValue="detail" variant="pills">
                    <Tabs.List className="overflow-x-auto flex-nowrap [&_*]:whitespace-nowrap">
                        <Tabs.Tab value="detail" leftSection={<Icon icon="uiw:setting-o" />}>{t('venue.detailTab')}</Tabs.Tab>
                        <Tabs.Tab value="fasilitas" leftSection={<Icon icon="uiw:appstore-o" />}>{t('venue.facilitiesTab')}</Tabs.Tab>
                        <Tabs.Tab value="jadwal" leftSection={<Icon icon="uiw:time" />}>{t('venue.scheduleTab')}</Tabs.Tab>
                        <Tabs.Tab value="area" leftSection={<Icon icon="uiw:appstore" />}>{t('venue.areaPricingTab')}</Tabs.Tab>
                        <Tabs.Tab value="blocked-dates" leftSection={<Icon icon="uiw:date" />}>{t('venue.blockedDatesTab')}</Tabs.Tab>
                        <Tabs.Tab value="rules" leftSection={<Icon icon="uiw:file-text" />}>{t('venue.rulesTab')}</Tabs.Tab>
                        <Tabs.Tab value="faqs" leftSection={<Icon icon="uiw:comment" />}>{t('venue.faqTab')}</Tabs.Tab>
                    </Tabs.List>

                    <Tabs.Panel value="detail" pt="md">
                        <TabPanelBox>
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing={20}>
                            <Field label={t('venue.maxCapacity')}>
                                {v.max_capacity ? String(v.max_capacity) : '-'}
                            </Field>
                            <Field label={t('venue.seatCapacity')}>
                                {v.seat_capacity ? String(v.seat_capacity) : '-'}
                            </Field>
                            <Field label={t('venue.downPayment')}><Rupiah value={v.minimum_price} /></Field>
                            <Field label={t('venue.pricePerDay')}><Rupiah value={v.starting_price} /></Field>
                            <Field label={t('venue.pricePerHour')}><Rupiah value={v.per_hour_price} /></Field>
                        </SimpleGrid>
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="fasilitas" pt="md">
                        <TabPanelBox>
                        {selectedFacilities.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {selectedFacilities.map((f: any, i: number) => (
                                    <TintCard key={i}>
                                        <Text fw={600} size="sm">{f.facility_name || f.name}</Text>
                                        <Text size="xs" c="gray" mt={2}>
                                            {f.facility_description || f.description || t('venue.noFacilityDescription')}
                                        </Text>
                                    </TintCard>
                                ))}
                            </div>
                        ) : (
                            <EmptyText>{t('venue.noFacilities')}</EmptyText>
                        )}
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="jadwal" pt="md">
                        <TabPanelBox>
                        <Stack gap={20}>
                            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing={20}>
                                <Field label={t('venue.scheduleName')}>{schedule.name || '-'}</Field>
                                <Field label={t('venue.scheduleStatus')}>{schedule.status || '-'}</Field>
                                <Field label={t('venue.startDate')}>{formatDate(schedule.start_date)}</Field>
                                <Field label={t('venue.endDate')}>{formatDate(schedule.end_date)}</Field>
                                <Field label={t('venue.scheduleDescription')}>{schedule.description || '-'}</Field>
                                {operatingHours.length === 0 && v.opening_hour && (
                                    <Field label={t('venue.openTime')}>{formatTime(v.opening_hour)}</Field>
                                )}
                            </SimpleGrid>

                            <Text fw={600} size="lg">{t('venue.operatingHours')}</Text>
                            {operatingHours.length > 0 ? (
                                <Stack gap={10}>
                                    {operatingHours.map((item: any, i: number) => {
                                        const isClosed = item?.is_closed === true || item?.is_closed === 1 || item?.is_closed === '1';
                                        return (
                                            <TintCard key={i}>
                                                <Flex align="center" justify="space-between" wrap="wrap" gap={15}>
                                                    <Text fw={600} size="sm">{t(`venue.days.${item?.day_of_week}`, { defaultValue: '-' })}</Text>
                                                    {isClosed ? (
                                                        <Badge variant="light" color="red">{t('venue.closed')}</Badge>
                                                    ) : (
                                                        <Text size="sm" c="dimmed">
                                                            {formatTime(item?.open_time)} - {formatTime(item?.close_time)}
                                                        </Text>
                                                    )}
                                                </Flex>
                                            </TintCard>
                                        );
                                    })}
                                </Stack>
                            ) : (
                                <EmptyText>{`${t('venue.operatingHours')} -`}</EmptyText>
                            )}
                        </Stack>
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="area" pt="md">
                        <TabPanelBox>
                        <Stack gap={20}>
                            <Text fw={600} size="lg">{t('venue.areas')}</Text>
                            {areas.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {areas.map((area: any, i: number) => (
                                        <TintCard key={i}>
                                            <Stack gap={5}>
                                                <Text fw={600} size="sm">{area?.name || '-'}</Text>
                                                <Text size="xs" c="dimmed">{t('venue.capacity')}: {area?.capacity ?? '-'}</Text>
                                                <Text size="xs" c="dimmed">
                                                    {t('venue.basePrice')}: <Rupiah value={area?.base_price} />
                                                </Text>
                                            </Stack>
                                        </TintCard>
                                    ))}
                                </div>
                            ) : (
                                <EmptyText>{t('venue.noAreas')}</EmptyText>
                            )}

                            <Text fw={600} size="lg">{t('venue.customPrices')}</Text>
                            {prices.length > 0 ? (
                                <Stack gap={10}>
                                    {prices.map((price: any, i: number) => (
                                        <TintCard key={i}>
                                            <SimpleGrid cols={{ base: 2, md: 4 }} spacing={15}>
                                                <Field label={t('venue.selectArea')}>{resolvePriceAreaName(price)}</Field>
                                                <Field label={t('venue.priceType')}>
                                                    {price?.pricing_type === 'hourly'
                                                        ? t('venue.pricePerHour')
                                                        : price?.pricing_type === 'daily'
                                                            ? t('venue.pricePerDay')
                                                            : (price?.pricing_type || '-')}
                                                </Field>
                                                <Field label={t('venue.dayType')}>{price?.day_type || '-'}</Field>
                                                <Field label={t('venue.price')}><Rupiah value={price?.price} /></Field>
                                                <Field label={t('venue.startTime')}>{formatTime(price?.start_time)}</Field>
                                                <Field label={t('venue.endTime')}>{formatTime(price?.end_time)}</Field>
                                            </SimpleGrid>
                                        </TintCard>
                                    ))}
                                </Stack>
                            ) : (
                                <EmptyText>{t('venue.noCustomPrices')}</EmptyText>
                            )}
                        </Stack>
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="blocked-dates" pt="md">
                        <TabPanelBox>
                        {blockedDates.length > 0 ? (
                            <Stack gap={10}>
                                {blockedDates.map((item: any, i: number) => (
                                    <TintCard key={i}>
                                        <Flex gap={15} align="center" wrap="wrap" justify="space-between">
                                            <Text size="sm" fw={600}>
                                                {formatDate(item?.start_date)}
                                                {item?.start_date !== item?.end_date && item?.end_date ? ` - ${formatDate(item.end_date)}` : ''}
                                            </Text>
                                            <Text size="sm" c="dimmed">{item?.reason || '-'}</Text>
                                        </Flex>
                                    </TintCard>
                                ))}
                            </Stack>
                        ) : (
                            <EmptyText>{t('venue.noBlockedDates')}</EmptyText>
                        )}
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="rules" pt="md">
                        <TabPanelBox>
                        {rules.length > 0 ? (
                            <Stack gap={10}>
                                {rules.map((rule: any, i: number) => (
                                    <TintCard key={i}>
                                        <Stack gap={2}>
                                            <Text fw={600} size="sm">{rule?.title || '-'}</Text>
                                            {rule?.description && <Text size="xs" c="dimmed">{rule.description}</Text>}
                                        </Stack>
                                    </TintCard>
                                ))}
                            </Stack>
                        ) : (
                            <EmptyText>{t('venue.noRules')}</EmptyText>
                        )}
                        </TabPanelBox>
                    </Tabs.Panel>

                    <Tabs.Panel value="faqs" pt="md">
                        <TabPanelBox>
                        {faqs.length > 0 ? (
                            <Accordion variant="filled" radius="lg">
                                {faqs.map((faq: any, i: number) => (
                                    <Accordion.Item key={i} value={String(i)}>
                                        <Accordion.Control>{faq?.question || '-'}</Accordion.Control>
                                        <Accordion.Panel>
                                            <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{faq?.answer || '-'}</Text>
                                        </Accordion.Panel>
                                    </Accordion.Item>
                                ))}
                            </Accordion>
                        ) : (
                            <EmptyText>{t('venue.noFaqs')}</EmptyText>
                        )}
                        </TabPanelBox>
                    </Tabs.Panel>
                </Tabs>

                {/* Alamat & kontak */}
                <SimpleGrid cols={{ base: 1, md: 2 }} spacing={20}>
                    <Stack gap={15}>
                        <Flex gap={10} align="center">
                            <IconChip icon="tabler:map-pin" />
                            <Text size="lg" fw={600}>{t('venue.address')}</Text>
                        </Flex>
                        <Field label={t('venue.region')}>{v.location_name || '-'}</Field>
                        <Field label={t('venue.addressDetail')}>{v.location_detail || '-'}</Field>
                        <Field label={t('venue.mapsLink')}>
                            {mapsUrl ? (
                                <Anchor href={mapsUrl} target="_blank" rel="noopener noreferrer" size="sm">
                                    {mapsUrl}
                                </Anchor>
                            ) : (
                                <Text size="sm" fw={500}>{v.location || '-'}</Text>
                            )}
                        </Field>
                    </Stack>

                    <Stack gap={15}>
                        <Flex gap={10} align="center">
                            <IconChip icon="tabler:phone" />
                            <Text size="lg" fw={600}>{t('venue.contactPerson')}</Text>
                        </Flex>
                        <Field label={t('venue.contactName')}>{v.contact_person_name || '-'}</Field>
                        <Field label={t('venue.contactEmail')}>{v.contact_person_email || '-'}</Field>
                        <Field label={t('venue.contactPhone')}>{v.contact_person_phone || '-'}</Field>
                    </Stack>
                </SimpleGrid>

                {/* List booking */}
                <Stack gap={15}>
                    <Flex gap={10} align="center">
                        <IconChip icon="akar-icons:calendar" />
                        <Text size="lg" fw={600}>{t('venue.listBooking')}</Text>
                    </Flex>
                    {bookings.length > 0 ? bookings.map((e: any, i: number) => (
                        <TintCard key={i}>
                            <Flex justify="space-between" gap={15} wrap="wrap">
                                <Stack gap={0}>
                                    {e?.event_banner && (
                                        <AspectRatio ratio={16 / 5} maw={500} w="100%">
                                            <Image src={e.event_banner} radius={8} alt={e?.event_name || 'Event'} />
                                        </AspectRatio>
                                    )}
                                    <Flex align="center" gap={8} mt={10}>
                                        <Text size="sm" c="gray">{formatDate(e?.start_date)}</Text>
                                        {e?.start_date != e?.end_date && e?.end_date && (
                                            <Text size="sm" c="gray">- {formatDate(e.end_date)}</Text>
                                        )}
                                    </Flex>
                                    <Text size="lg" fw={600} className="capitalize">{e?.event_name || '-'}</Text>
                                </Stack>
                                <Stack gap={5} align="end" justify="space-between">
                                    <Flex align="center" gap={8}>
                                        <Text size="sm" c="gray">{t('event.paymentStatus')}:</Text>
                                        <Badge variant="light" className="capitalize" size="lg" color={
                                            String(e?.payment_status ?? '').toLowerCase() == 'pending' ? 'yellow' :
                                                String(e?.payment_status ?? '').toLowerCase() == 'verified' ? 'green' : 'red'
                                        }>{e?.payment_status || '-'}</Badge>
                                    </Flex>
                                    <Flex align="center" gap={8}>
                                        <Text size="sm" c="gray">{t('venue.totalPaid')}</Text>
                                        <Rupiah value={e?.grandtotal} />
                                    </Flex>
                                </Stack>
                            </Flex>
                        </TintCard>
                    )) : (
                        <Alert radius={10} color="gray" icon={<Icon icon="uiw:information-o" />}>
                            {t('venue.noTransactions')}
                        </Alert>
                    )}
                </Stack>
            </Stack>
        </Card>
    );
}
