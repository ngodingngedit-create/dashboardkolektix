import { VenueProps } from "@/utils/globalInterface";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Accordion, ActionIcon, Alert, AspectRatio, Badge, Box, Button, Card, Center, Divider, Flex, Grid, Group, Image, Modal, NumberFormatter, NumberInput, Pill, PillGroup, Select, SimpleGrid, Skeleton, Stack, Text, TextInput, Title, UnstyledButton } from "@mantine/core";
import { Carousel } from '@mantine/carousel';
import { DatePickerInput } from "@mantine/dates";
import { useEffect, useMemo, useState } from "react";
import { VenueListResponse } from "../venue/type";
import { useListState, useSetState } from "@mantine/hooks";
import fetch from "@/utils/fetch";
import useLoggedUser from "@/utils/useLoggedUser";
import moment from "moment";
import { modals } from "@mantine/modals";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";

type DateList = {
    date?: string;
    start_time?: string;
    end_time?: string;
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const timeToMinutes = (time?: string | null) => {
    if (!time) return null;
    const [h, m] = time.split(":").map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};

const formatTime = (value?: string | null) => {
    if (!value) return '-';
    return /^\d{2}:\d{2}/.test(value) ? value.slice(0, 5) : value;
};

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

export default function VenuePos() {
    const router = useRouter();
    const { t } = useTranslation();
    const [loading, setLoading] = useListState<string>();
    const [venue, setVenue] = useListState<VenueListResponse>();
    const user = useLoggedUser();
    const [open, setOpen] = useState<string>();
    const [selectedVenue, setSelectedVenue] = useState<VenueListResponse>();
    const [venueDetail, setVenueDetail] = useState<VenueListResponse>();
    const [venueFacilities, setVenueFacilities] = useState<any[]>([]);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [date, setDate] = useListState<DateList>([]);
    const [dummyDate, setDummyDate] = useSetState<DateList>({});
    const [selectedPayment, setSelectedPayment] = useState<string>();

    // Total harga otomatis: per_hour_price x durasi tiap jadwal (fallback
    // starting_price per jadwal bila tarif per jam kosong). Diskon tidak
    // ikut mengurangi total pada tahap ini.
    const totalHarga = useMemo(() => {
        if (!selectedVenue) return 0;
        const perHour = Number(selectedVenue.per_hour_price) || 0;
        const flatPrice = Number(selectedVenue.starting_price) || 0;
        const toMinutes = (time?: string) => {
            if (!time) return null;
            const [h, m] = time.split(":").map(Number);
            return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
        };
        return date.reduce((sum, entry) => {
            if (perHour > 0) {
                const start = toMinutes(entry.start_time);
                const end = toMinutes(entry.end_time);
                const minutes = start != null && end != null ? end - start : 0;
                return sum + (minutes > 0 ? Math.round(perHour * (minutes / 60)) : 0);
            }
            return sum + flatPrice;
        }, 0);
    }, [selectedVenue, date]);

    // Data venue terpilih: utamakan detail (punya jadwal/blocked dates/jam
    // operasional), fallback ke objek list selama detail dimuat/gagal dimuat.
    const detail: any = venueDetail ?? selectedVenue ?? {};
    const schedule: any = detail.schedule ?? detail.has_venue_schedule ?? {};
    const operatingHours: any[] = asArray<any>(detail.operating_hours).length > 0
        ? asArray<any>(detail.operating_hours)
        : asArray<any>(detail.operatingHours);
    const blockedDates: any[] = asArray<any>(detail.blocked_dates);
    const previewGallery: string[] = asArray<any>(detail.venue_gallery)
        .map((g: any) => (typeof g === 'string' ? g : g?.image_url))
        .filter(Boolean);
    if (previewGallery.length === 0 && typeof detail.image_url === 'string' && detail.image_url) {
        previewGallery.push(detail.image_url);
    }

    const facilityNames: string[] = Array.from(new Set([
        ...asArray<any>(detail.venue_facilities),
        ...venueFacilities,
        ...asArray<any>(detail.facility),
    ]
        .map((f: any) => (typeof f === 'string' ? f : f?.facility_name || f?.name))
        .map((name: any) => (typeof name === 'string' ? name.trim() : ''))
        .filter(Boolean)));

    const scheduleStart = schedule?.start_date && moment(schedule.start_date).isValid()
        ? moment(schedule.start_date) : null;
    const scheduleEnd = schedule?.end_date && moment(schedule.end_date).isValid()
        ? moment(schedule.end_date) : null;
    const minBookingDate = scheduleStart && scheduleStart.isAfter(moment().startOf('day'))
        ? scheduleStart.toDate() : new Date();
    const maxBookingDate = scheduleEnd ? scheduleEnd.toDate() : undefined;

    const isOperatingClosed = (entry: any) =>
        entry?.is_closed === true || entry?.is_closed === 1 || entry?.is_closed === '1';

    const isDateExcluded = (value: Date) => {
        const day = moment(value);
        const isBlocked = blockedDates.some((b: any) => {
            const start = moment(b?.start_date);
            const end = moment(b?.end_date || b?.start_date);
            return start.isValid() && end.isValid() && day.isBetween(start, end, 'day', '[]');
        });
        if (isBlocked) return true;
        if (operatingHours.length > 0) {
            const entry = operatingHours.find((h: any) => Number(h?.day_of_week) === day.day());
            if (entry && isOperatingClosed(entry)) return true;
        }
        return false;
    };

    const operatingSummary = [...operatingHours]
        .sort((a: any, b: any) => (Number(a?.day_of_week) || 0) - (Number(b?.day_of_week) || 0))
        .map((h: any) => isOperatingClosed(h)
            ? `${t(`venue.days.${h.day_of_week}`)} ${t('venue.closed')}`
            : `${t(`venue.days.${h.day_of_week}`)} ${formatTime(h?.open_time)}-${formatTime(h?.close_time)}`)
        .join(' · ');

    const selectedDayOperating = dummyDate.date
        ? operatingHours.find((h: any) => Number(h?.day_of_week) === moment(dummyDate.date).day())
        : undefined;
    const selectedDayLabel = selectedDayOperating
        ? `${t(`venue.days.${moment(dummyDate.date).day()}`)}: ${isOperatingClosed(selectedDayOperating)
            ? t('venue.closed')
            : `${formatTime(selectedDayOperating.open_time)} - ${formatTime(selectedDayOperating.close_time)}`}`
        : operatingSummary;

    const blockedSummary = blockedDates
        .map((b: any) => {
            const start = moment(b?.start_date);
            if (!start.isValid()) return null;
            const end = moment(b?.end_date || b?.start_date);
            const range = end.isValid() && !end.isSame(start, 'day')
                ? `${start.format('DD MMM YYYY')} - ${end.format('DD MMM YYYY')}`
                : start.format('DD MMM YYYY');
            return b?.reason ? `${range} (${b.reason})` : range;
        })
        .filter(Boolean)
        .join(', ');

    const allTimeOptions = Array.from({ length: 48 }).map((_, i) => {
        const hour = Math.floor(i / 2);
        const minute = i % 2 === 0 ? '00' : '30';
        const time = `${hour.toString().padStart(2, '0')}:${minute}`;
        return { value: time, label: time };
    });
    const openMinutes = selectedDayOperating && !isOperatingClosed(selectedDayOperating)
        ? timeToMinutes(selectedDayOperating.open_time) : null;
    const closeMinutes = selectedDayOperating && !isOperatingClosed(selectedDayOperating)
        ? timeToMinutes(selectedDayOperating.close_time) : null;
    const timeOptions = openMinutes != null && closeMinutes != null && closeMinutes > openMinutes
        ? allTimeOptions.filter((opt) => {
            const mins = timeToMinutes(opt.value) ?? -1;
            return mins >= openMinutes && mins <= closeMinutes;
        })
        : allTimeOptions;

    const getData = async () => {
        if (!user) return;
        await fetch<any, VenueListResponse[]>({
            url: 'creator-data/venue',
            method: 'GET',
            success: ({ data }) => data && setVenue.setState(data),
            before: () => setLoading.append('getdata'),
            complete: () => setLoading.filter(e => e != 'getdata'),
        });
    }

    const fetchVenueDetail = async (venueId: number | string) => {
        setLoadingDetail(true);
        await fetch<any, VenueListResponse>({
            url: 'creator-data/venue/' + venueId,
            method: 'GET',
            success: (data) => {
                if (data?.data) {
                    setVenueDetail(data.data);
                    setVenueFacilities(asArray<any>((data as any).dataFacilities));
                }
            },
            error: (err) => {
                console.error('Failed to fetch venue detail:', err);
                setVenueDetail(undefined);
                setVenueFacilities([]);
            },
            complete: () => setLoadingDetail(false),
        });
    }

    useEffect(() => {
        setDummyDate({
            date: undefined,
            start_time: undefined,
            end_time: undefined,
        })
    }, [open]);

    useEffect(() => {
        getData();
    }, [user]);

    return (
        <>

            <Stack className={`p-[20px] md:p-[24px]`} gap={20} w="100%" pb={100}>
<Stack gap={0}>
<Flex align="center" gap={12}>
<button
type="button"
onClick={() => router.push('/dashboard/venue')}
className="flex h-10 w-10 items-center justify-center shrink-0 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm"
>
<Icon icon="ph:arrow-left-bold" />
</button>
<Stack gap={0}>
<Title size="h2" mb={4}>{t('venue.pos.title')}</Title>
<Text size="sm" c="gray">{t('venue.pos.subtitle')}</Text>
</Stack>
</Flex>
</Stack>

                <div className="flex flex-col md:flex-row gap-5">
                    <Stack className="min-w-0 flex-1">
                        <Card withBorder radius="xl" p="md">
                            <Stack>
                                {loading.includes('getdata') ? (
                                    <>
                                        <Skeleton height={20} width="40%" radius="sm" />
                                        <Skeleton height={36} radius="xl" />
                                        <Skeleton height={80} radius="xl" />
                                    </>
                                ) : (
                                <>
                                <Flex align="center" gap={10}>
                                    <Icon icon="tabler:building" className="text-primary-base" />
                                    <Text size="sm" className={`!text-primary-base`}>{t('venue.info')}</Text>
                                </Flex>

                                <Select
                                    placeholder={t('venue.pos.selectVenue')}
                                    data={venue.map(v => ({ value: String(v.id), label: v.name }))}
                                    value={selectedVenue ? String(selectedVenue.id) : null}
                                    onChange={(val) => {
                                        const ven = venue.find(v => String(v.id) === val);
                                        setSelectedVenue(ven);
                                        setVenueDetail(undefined);
                                        setVenueFacilities([]);
                                        setDate.setState([]);
                                        setDummyDate({ date: undefined, start_time: undefined, end_time: undefined });
                                        if (ven?.id) fetchVenueDetail(ven.id);
                                    }}
                                    size="sm"
                                    radius="xl"
                                    searchable
                                />

                                {selectedVenue && (loadingDetail ? (
                                    <Skeleton height={236} radius="xl" className="mx-auto w-full" style={{ maxWidth: 420 }} />
                                ) : (
                                    <Card withBorder radius="xl" p="sm">
                                        <Stack gap="sm">
                                            {previewGallery.length > 1 ? (
                                                <div className="overflow-hidden rounded-xl w-full mx-auto" style={{ maxWidth: 420 }}>
                                                    <Carousel withIndicators withControls={false} controlSize={22} loop slideSize="100%" slideGap={0}>
                                                        {previewGallery.map((src, i) => (
                                                            <Carousel.Slide key={i}>
                                                                <AspectRatio ratio={16 / 9}>
                                                                    <Image src={src} alt={detail.name ? `${detail.name} - ${i + 1}` : `Venue ${i + 1}`} />
                                                                </AspectRatio>
                                                            </Carousel.Slide>
                                                        ))}
                                                    </Carousel>
                                                </div>
                                            ) : previewGallery.length === 1 ? (
                                                <div className="w-full mx-auto" style={{ maxWidth: 420 }}>
                                                    <AspectRatio ratio={16 / 9}>
                                                        <Image src={previewGallery[0]} alt={detail.name || 'Venue'} radius="lg" />
                                                    </AspectRatio>
                                                </div>
                                            ) : (
                                                <div className="w-full mx-auto" style={{ maxWidth: 420 }}>
                                                    <AspectRatio ratio={16 / 9}>
                                                        <Image src="https://placehold.co/600x400?text=No+Image" alt={detail.name || 'Venue'} radius="lg" />
                                                    </AspectRatio>
                                                </div>
                                            )}

                                            <Stack gap={2}>
                                                <Flex align="center" gap={8} wrap="wrap">
                                                    <Text fw={600}>{detail.name || selectedVenue.name}</Text>
                                                    {detail.has_venue_category?.name && (
                                                        <Badge variant="light" size="sm">{detail.has_venue_category.name}</Badge>
                                                    )}
                                                </Flex>
                                                {(detail.location_name || detail.location_detail || detail.location) && (
                                                    <Flex align="center" gap={4}>
                                                        <Icon icon="tabler:map-pin" className="text-gray-400" width={14} />
                                                        <Text size="xs" c="dimmed">{detail.location_name || detail.location_detail || detail.location}</Text>
                                                    </Flex>
                                                )}
                                            </Stack>

                                            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md">
                                                <Stack gap={0}>
                                                    <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.pricePerDay')}</Text>
                                                    <Rupiah value={detail.starting_price} />
                                                </Stack>
                                                <Stack gap={0}>
                                                    <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.pricePerHour')}</Text>
                                                    <Rupiah value={detail.per_hour_price} />
                                                </Stack>
                                                <Stack gap={0}>
                                                    <Text size="xs" c="dimmed" fw={700} tt="uppercase">{t('venue.downPayment')}</Text>
                                                    <Rupiah value={detail.minimum_price} />
                                                </Stack>
                                            </SimpleGrid>

                                            {(detail.max_capacity > 0 || detail.seat_capacity > 0) && (
                                                <Text size="xs" c="dimmed">
                                                    {detail.max_capacity > 0 && `${t('venue.maxCapacity')}: ${detail.max_capacity}`}
                                                    {detail.max_capacity > 0 && detail.seat_capacity > 0 && ' · '}
                                                    {detail.seat_capacity > 0 && `${t('venue.seatCapacity')}: ${detail.seat_capacity}`}
                                                </Text>
                                            )}

                                            {facilityNames.length > 0 && (
                                                <PillGroup>
                                                    {facilityNames.map((name) => (
                                                        <Pill key={name} size="xs">{name}</Pill>
                                                    ))}
                                                </PillGroup>
                                            )}

                                            {(schedule?.name || scheduleStart || operatingSummary) && (
                                                <Stack gap={0}>
                                                    {schedule?.name && <Text size="xs" fw={600}>{schedule.name}</Text>}
                                                    {scheduleStart && (
                                                        <Text size="xs" c="dimmed">
                                                            {scheduleStart.format('DD MMM YYYY')}
                                                            {scheduleEnd ? ` - ${scheduleEnd.format('DD MMM YYYY')}` : ''}
                                                        </Text>
                                                    )}
                                                    {operatingSummary && <Text size="xs" c="dimmed">{operatingSummary}</Text>}
                                                </Stack>
                                            )}
                                        </Stack>
                                    </Card>
                                ))}
                                </>
                                )}
                            </Stack>
                        </Card>

                        <Card withBorder radius="xl" p="md" shadow="sm">
                            <Stack gap="xl">
                                <Flex align="center" gap={12}>
                                                                <Box className="p-2 rounded-xl bg-primary-base/10 text-primary-base">
                                        <Icon icon="uil:calendar" width={24} />
                                    </Box>
                                    <Stack gap={0}>
                                        <Text size="lg" fw={700} className="!text-gray-800">{t('venue.pos.bookingDate')}</Text>
                                        <Text size="xs" c="dimmed">{t('venue.pos.bookingDateDesc')}</Text>
                                    </Stack>
                                </Flex>

                                <Stack gap="md">
                                    <DatePickerInput
                                        disabled={!selectedVenue || loadingDetail}
                                        minDate={minBookingDate}
                                        maxDate={maxBookingDate}
                                        excludeDate={isDateExcluded}
                                        label={t('venue.pos.selectDate')}
                                        placeholder={t('venue.pos.selectDatePlaceholder')}
                                        leftSection={<Icon icon="solar:calendar-date-bold-duotone" className="text-primary-base" width={18} />}
                                        value={dummyDate.date ? new Date(dummyDate.date) : undefined}
                                        onChange={e => setDummyDate({ date: e ? moment(e).format('YYYY-MM-DD') : undefined, start_time: undefined, end_time: undefined })}
                                        size="sm"
                                        radius="xl"
                                    />

                                    {!selectedVenue ? (
                                        <Text size="xs" c="dimmed">{t('venue.pos.selectVenueFirst')}</Text>
                                    ) : (schedule?.name || scheduleStart || operatingSummary || blockedSummary) && (
                                        <Box className="p-4 rounded-2xl bg-gray-50 border border-light-grey">
                                            <Stack gap={4}>
                                                <Text size="xs" fw={700} c="gray.6" className="uppercase tracking-wider">{t('venue.schedule.venueSchedule')}</Text>
                                                {schedule?.name && <Text size="sm" fw={600}>{schedule.name}</Text>}
                                                {scheduleStart && (
                                                    <Text size="xs" c="dimmed">
                                                        {scheduleStart.format('DD MMM YYYY')}
                                                        {scheduleEnd ? ` - ${scheduleEnd.format('DD MMM YYYY')}` : ''}
                                                    </Text>
                                                )}
                                                {selectedDayLabel && <Text size="xs" c="dimmed">{selectedDayLabel}</Text>}
                                                {blockedSummary && (
                                                    <Text size="xs" c="dimmed">
                                                        {t('venue.blockedDates')}: {blockedSummary}
                                                    </Text>
                                                )}
                                            </Stack>
                                        </Box>
                                    )}

                                    <Box className="p-4 rounded-2xl bg-gray-50 border border-light-grey">
                                        <Text size="xs" fw={700} mb={10} c="gray.6" className="uppercase tracking-wider">{t('venue.pos.bookingDuration')}</Text>
                                        <Grid align="center" gutter="sm">
                                            <Grid.Col span={{ base: 12, sm: 5 }}>
                                                <Select
                                                    label={t('venue.pos.startTime')}
                                                    placeholder={t('venue.pos.selectTime')}
                                                    leftSection={<Icon icon="solar:clock-circle-bold-duotone" className="text-green-500" width={18} />}
                                                    data={timeOptions}
                                                    value={dummyDate.start_time || null}
                                                    onChange={val => setDummyDate({ ...dummyDate, start_time: val || undefined })}
                                                    size="sm"
                                                    radius="xl"
                                                    searchable
                                                />
                                            </Grid.Col>
                                            <Grid.Col span={{ base: 12, sm: 2 }}>
                                                <Center pt={{ base: 0, sm: 25 }}>
                                                    <Icon icon="solar:arrow-right-linear" className="text-gray-400" width={20} />
                                                </Center>
                                            </Grid.Col>
                                            <Grid.Col span={{ base: 12, sm: 5 }}>
                                                <Select
                                                    label={t('venue.pos.endTime')}
                                                    placeholder={t('venue.pos.selectTime')}
                                                    leftSection={<Icon icon="solar:clock-circle-bold-duotone" className="text-red-500" width={18} />}
                                                    data={timeOptions}
                                                    value={dummyDate.end_time || null}
                                                    onChange={val => setDummyDate({ ...dummyDate, end_time: val || undefined })}
                                                    size="sm"
                                                    radius="xl"
                                                    searchable
                                                />
                                            </Grid.Col>
                                        </Grid>
                                    </Box>

                                    <Flex justify="flex-end">
                                        <Button
                                            onClick={() => {
                                                setDate.append(dummyDate);
                                                setDummyDate({ date: undefined, start_time: undefined, end_time: undefined });
                                            }}
                                            disabled={!selectedVenue || loadingDetail || !dummyDate.date || !dummyDate.end_time || !dummyDate.start_time}
                                            variant="filled"
                                            color="blue"
                                            size="sm"
                                            radius="xl"
                                            leftSection={<Icon icon="solar:add-circle-bold-duotone" width={22} />}
                                            className="shadow-md hover:shadow-lg transition-all"
                                        >
                                            {t('venue.pos.addToSchedule')}
                                        </Button>
                                    </Flex>
                                </Stack>

                                {date.length > 0 && (
                                    <Stack gap="md" mt="xs">
                                        <Divider label={<Text size="xs" fw={700} c="dimmed">{t('venue.pos.selectedSchedule')}</Text>} labelPosition="center" />
                                        <Grid gutter="md">
                                            {date.map((e, i) => (
                                                <Grid.Col span={{ base: 12, md: 12 }} key={i}>
                                                    <Card p="md" withBorder radius="xl" className="!bg-white hover:!border-primary-base transition-colors shadow-sm">
                                                        <Flex justify="space-between" align="center">
                                                            <Group gap="md">
                                                                <Box className="p-2 rounded-2xl bg-primary-base/5 text-primary-base border border-primary-base/10">
                                                                    <Icon icon="solar:calendar-minimalistic-bold-duotone" width={24} />
                                                                </Box>
                                                                <Stack gap={2}>
                                                                    <Text fw={700} size="md" className="text-gray-800">{moment(e.date).format('DD MMMM YYYY')}</Text>
                                                                    <Group gap={6}>
                                                                        <Icon icon="solar:clock-circle-linear" width={14} className="text-gray-400" />
                                                                        <Text size="sm" fw={600} className="text-primary-base">{e.start_time} â€” {e.end_time}</Text>
                                                                    </Group>
                                                                </Stack>
                                                            </Group>
                                                            <ActionIcon
                                                                color="red"
                                                                variant="light"
                                                                radius="xl"
                                                                size="md"
                                                                onClick={() => setDate.remove(i)}
                                                            >
                                                                <Icon icon="solar:trash-bin-trash-bold-duotone" width={20} />
                                                            </ActionIcon>
                                                        </Flex>
                                                    </Card>
                                                </Grid.Col>
                                            ))}
                                        </Grid>
                                    </Stack>
                                )}
                            </Stack>
                        </Card>

                        <Accordion variant="separated" radius="xl" defaultValue="data-pemesan">
                            <Accordion.Item value="data-pemesan" className="!border !border-[#dee2e6]">
                                <Accordion.Control icon={<Icon icon="ep:user" className="text-primary-base text-lg" />}>
                                    <Text size="sm" fw={600} className={`!text-primary-base`}>{t('venue.pos.bookerData')}</Text>
                                </Accordion.Control>
                                <Accordion.Panel>
                                    <Stack gap="md" pt="xs">
                                        <TextInput
                                            required
                                            label={t('venue.pos.bookerName')}
                                            placeholder={t('venue.pos.enterBookerName')}
                                            size="sm"
                                            radius="xl"
                                        />
                                        <TextInput
                                            required
                                            label={t('venue.pos.bookerEmail')}
                                            placeholder={t('venue.pos.enterBookerEmail')}
                                            size="sm"
                                            radius="xl"
                                        />
                                        <TextInput
                                            required
                                            label={t('venue.pos.bookerPhone')}
                                            placeholder={t('venue.pos.enterBookerPhone')}
                                            size="sm"
                                            radius="xl"
                                        />
                                    </Stack>
                                </Accordion.Panel>
                            </Accordion.Item>
                        </Accordion>
                    </Stack>

                    <Stack w={{ base: "100%", md: 300 }} className="shrink-0">
                        <Card p="md" withBorder radius="xl" className={`static md:sticky md:top-0 !overflow-visible`}>
                            <Stack>
                                <Flex align="center" gap={10}>
                                    <Icon icon="ep:money" className="text-primary-base text-[20px]" />
                                    <Text size="sm" className={`!text-primary-base`}>{t('venue.pos.paymentMethod')}</Text>
                                </Flex>

                                <Select
                                    placeholder={t('venue.pos.selectPaymentMethod')}
                                    data={[{ value: 'Cash', label: 'Cash' }]}
                                    value={selectedPayment}
                                    onChange={(val) => setSelectedPayment(val || undefined)}
                                    size="sm"
                                    radius="xl"
                                    searchable
                                />
                            </Stack>
                        </Card>

                        <Card p="md" withBorder radius="xl" className={`static md:sticky md:top-0 !overflow-visible`}>
                            <Stack>
                                <Flex align="center" gap={10}>
                                    <Icon icon="ic:baseline-percent" className="text-primary-base text-[20px]" />
                                    <Text size="sm" className={`!text-primary-base`}>{t('venue.pos.additionalDiscount')}</Text>
                                </Flex>

                                <NumberInput
                                    placeholder={t('venue.pos.enterAdditionalDiscount')}
                                    prefix="Rp "
                                    thousandSeparator="."
                                    decimalSeparator=","
                                    hideControls
                                    size="sm"
                                    radius="xl"
                                />
                            </Stack>
                        </Card>

                        <Card p="md" withBorder radius="xl" className={`static md:sticky md:top-0 !overflow-visible`}>
                            <Stack>
                                <Flex align="center" gap={10}>
                                    <Icon icon="material-symbols-light:order-approve-outline" className="text-primary-base text-[20px]" />
                                    <Text size="sm" className={`!text-primary-base`}>{t('venue.pos.orderSummary')}</Text>
                                </Flex>

                                <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
                                    <Text>{t('venue.pos.total')}</Text>
                                    <Text><NumberFormatter value={totalHarga} /></Text>
                                </Flex>
                            </Stack>
                        </Card>

                    </Stack>
                </div>
            </Stack>

            <Card pos="fixed" className={`!bottom-0 !left-0 !right-0 !z-10 !border-t !border-[#d0d0d0]`} radius={0} py={15} px={30} style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
                <Flex justify="space-between" align="center" pl={{ base: 0, md: 90 }}>
                    <Stack gap={0}>
                        <Text size="sm" c="gray" fw={600}>{t('venue.pos.totalPayment')}</Text>
                        <Text size="xl" fw={800} c="blue"><NumberFormatter value={totalHarga} prefix="Rp " thousandSeparator="." decimalSeparator="," /></Text>
                    </Stack>
                    <Button
                        color="#194e9e"
                        rightSection={<Icon icon="uiw:check" />}
                        radius="xl"
                        size="sm"
                    >
                        {t('venue.pos.orderNow')}
                    </Button>
                </Flex>
            </Card>
        </>
    );
}