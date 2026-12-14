// // import { Get } from "@/utils/REST";
// // import { Badge, Box, Card, Flex, LoadingOverlay, ScrollArea, SegmentedControl, Select, Stack, Table, Tabs, Text, Title } from "@mantine/core";
// // import React, { useEffect, useMemo, useState } from "react";
// // import { useDidUpdate, useListState } from "@mantine/hooks";
// // import _ from "lodash";
// // import moment from "moment";
// // import { Tab } from "@nextui-org/react";
// // import TableData from "@/components/TableData";
// // import { EticketListResponse, EventListResponse, TransactionListResponse, TransactionStatusResponse } from "./type";
// // import fetch from "@/utils/fetch";
// // import useLoggedUser from "@/utils/useLoggedUser";

// // const Merch = () => {
// //   const [isr, setIsr] = useState(false);
// //   const [dataList, setDataList] = useState<TransactionListResponse[]>();
// //   const [dataListEticket, setDataListEticket] = useState<EticketListResponse[]>();
// //   const [eventList, setEventList] = useState<EventListResponse[]>();
// //   const [selectedEvent, setSelectedEvent] = useState<number>();
// //   const [transactionStatus, setTransactionStatus] = useState<TransactionStatusResponse[]>();
// //   const [loading, setLoading] = useListState<string>();
// //   const [transactionSegment, setTransactionSegment] = useState<string>("all");
// //   const user = useLoggedUser();

// //   useEffect(() => {
// //     setIsr(true);
// //   }, []);

// //   useDidUpdate(() => {
// //     getEvent();
// //   }, [isr]);

// //   useDidUpdate(() => {
// //     getData();
// //   }, [selectedEvent]);

// //   const getEvent = async () => {
// //     await fetch<any, EventListResponse[]>({
// //       url: "event",
// //       method: "GET",
// //       before: () => setLoading.append(""),
// //       success: ({ data }) => {
// //         if ((data?.length ?? 0) > 0 && data) {
// //           const _data = data.filter((e) => parseInt(e.creator_id) == user?.has_creator?.id);
// //           setEventList(_data);
// //           setSelectedEvent(_data[0].id);
// //         }
// //       },
// //       complete: () => setLoading.filter((e) => e != ""),
// //     });
// //     await fetch<any, any>({
// //       url: "transaction-statuses",
// //       method: "GET",
// //       before: () => setLoading.append(""),
// //       success: (_data) => {
// //         const data = _data as TransactionStatusResponse[];
// //         if ((data?.length ?? 0) > 0 && data) {
// //           setTransactionStatus(data);
// //         }
// //       },
// //       complete: () => setLoading.filter((e) => e != ""),
// //     });
// //   };

// //   const getData = async () => {
// //     await fetch<any, TransactionListResponse[]>({
// //       url: `list-transaction-by-event?event_id=${selectedEvent}`,
// //       method: "GET",
// //       before: () => setLoading.append("getdata"),
// //       success: ({ data }) => data && setDataList(data),
// //       complete: () => setLoading.filter((e) => e != "getdata"),
// //     });
// //     await fetch<any, TransactionListResponse[]>({
// //       url: `checkin-list/${selectedEvent}`,
// //       method: "GET",
// //       before: () => setLoading.append("getdata"),
// //       success: ({ data }) => data && setDataList(data),
// //       complete: () => setLoading.filter((e) => e != "getdata"),
// //     });
// //     await fetch<any, EticketListResponse[]>({
// //       url: `eticket/showcheckin/${selectedEvent}`,
// //       method: "GET",
// //       before: () => setLoading.append("getdata"),
// //       success: (data) => data && setDataListEticket(data as EticketListResponse[]),
// //       complete: () => setLoading.filter((e) => e != "getdata"),
// //     });
// //   };

// //   const listPemesan = useMemo(() => {
// //     return dataList
// //       ?.filter((e) => e.payment_status == "Verified")
// //       .map((e) => e.identities)
// //       .flat()
// //       .map((e) => ({
// //         "No. Identitas": e.nik,
// //         "Nama Pemesan": e.full_name,
// //         Email: e.email,
// //         "No. Telepon": e.no_telp,
// //         "Tanggal Dibuat": moment(e.created_at).format("HH:mm:ss DD MMM YYYY"),
// //       }));
// //   }, [dataList]);

// //   const listTransaksi = useMemo(() => {
// //     return dataList
// //       ?.filter((e) => (transactionSegment == "all" ? true : e.type_transaction == transactionSegment))
// //       .map((e) => ({
// //         ID: e.id,
// //         Email: e.identities.find((e) => e.is_pemesan == 1)?.email ?? "-",
// //         "No. Invoice": e.invoice_no,
// //         "Waktu Dikirim": moment(e.payment_date).format("HH:mm:ss DD MMM YYYY"),
// //         Status: (
// //           <Badge className={`[&_*]:!text-[12px] [&_*]:!font-[600]`} size="sm" color={transactionStatus?.find((z) => z.id == e.transaction_status_id)?.bgcolor}>
// //             {transactionStatus?.find((z) => z.id == e.transaction_status_id)?.name}
// //           </Badge>
// //         ),
// //         Type: <Text className={`capitalize`}>{e.type_transaction}</Text>,
// //       }));
// //   }, [dataList, transactionSegment]);

// //   const listCheckin = useMemo(() => {
// //     return dataListEticket
// //       ?.filter((e) => Boolean(e.is_checkin))
// //       .map((e) => ({
// //         Eticket: e.eticket_number,
// //         "Waktu Checkin": moment(e.checkin_date).format("HH:mm:ss DD MMM YYYY"),
// //       }));
// //   }, [dataListEticket]);

// //   if (!isr) return <></>;

// //   return (
// //     <div className={`p-[30px_20px] text-black flex flex-col gap-[25px]`}>
// //       <Flex gap={20} justify="space-between">
// //         <Stack gap={0}>
// //           <Title order={1} size="h2">
// //             Report Event
// //           </Title>
// //           <Text size="sm" c="gray">
// //             Halaman Report Event Anda
// //           </Text>
// //         </Stack>

// //         <Flex align="center" gap={10}>
// //           <Text size="sm">Pilih Event</Text>
// //           <Select value={String(selectedEvent)} data={eventList?.map((e) => ({ value: String(e.id), label: e.name }))} onChange={(e) => e && setSelectedEvent(parseInt(e))} />
// //         </Flex>
// //       </Flex>

// //       <Tabs defaultValue="pemesan">
// //         <Tabs.List>
// //           <Tabs.Tab value="transaksi">Data Penjualan</Tabs.Tab>
// //           <Tabs.Tab value="pemesan">Data Pemesan</Tabs.Tab>
// //           <Tabs.Tab value="checkin">Data Checkin</Tabs.Tab>
// //           <Tabs.Tab value="invitation">Data Invitation</Tabs.Tab>
// //         </Tabs.List>

// //         <Tabs.Panel value="pemesan">
// //           <Box mt={20}>
// //             <TableData loading={loading.includes("getdata")} tablekey="pemesan" withRowIndex data={listPemesan ?? []} mapData={(e) => ({ ...e })} />
// //           </Box>
// //         </Tabs.Panel>
// //         <Tabs.Panel value="transaksi">
// //           <Box mt={20}>
// //             <TableData
// //               loading={loading.includes("getdata")}
// //               headers={
// //                 <SegmentedControl
// //                   value={transactionSegment}
// //                   onChange={(e) => setTransactionSegment(e)}
// //                   data={[
// //                     { label: "All", value: "all" },
// //                     { label: "Online", value: "online" },
// //                     { label: "Offline", value: "offline" },
// //                   ]}
// //                   radius="xl"
// //                   color="#0b387c"
// //                 />
// //               }
// //               tablekey="transaksi"
// //               withRowIndex
// //               data={listTransaksi ?? []}
// //               mapData={(e) => ({ ...e })}
// //             />
// //           </Box>
// //         </Tabs.Panel>
// //         <Tabs.Panel value="checkin">
// //           <Box mt={20}>
// //             <TableData loading={loading.includes("getdata")} tablekey="transaksi" withRowIndex data={listCheckin ?? []} mapData={(e) => ({ ...e })} />
// //           </Box>
// //         </Tabs.Panel>
// //         <Tabs.Panel value="invitation">
// //           <Box mt={20}>
// //             <TableData loading={loading.includes("getdata")} tablekey="transaksi" withRowIndex data={[]} mapData={(e: any) => ({ ...e })} />
// //           </Box>
// //         </Tabs.Panel>
// //       </Tabs>
// //     </div>
// //   );
// // };

// // export default Merch;

// import { Badge, Box, Card, Flex, Select, Stack, Text, Title, Pagination, Button, SegmentedControl, Input, ActionIcon, Modal, Group, Accordion, TextInput } from "@mantine/core";
// import React, { useEffect, useMemo, useState } from "react";
// import { useDidUpdate, useListState } from "@mantine/hooks";
// import moment from "moment";
// import TableData from "@/components/TableData";
// import { EticketListResponse, EventListResponse, TransactionListResponse, TransactionStatusResponse, EventData } from "./type";
// import fetch from "@/utils/fetch";
// import useLoggedUser from "@/utils/useLoggedUser";
// import axios from "axios";
// import config from "@/Config";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faDownload, faEye, faPaperPlane, faPencil, faPlus, faSearch, faFilter, faTicketAlt, faTshirt, faChevronDown, faReceipt, faTrash } from "@fortawesome/free-solid-svg-icons";

// const Merch = () => {
//   const [isr, setIsr] = useState(false);
//   const [dataList, setDataList] = useState<TransactionListResponse[]>([]);
//   const [dataListEticket, setDataListEticket] = useState<EticketListResponse[]>();
//   const [eventList, setEventList] = useState<EventListResponse[]>();
//   const [eventData, setEventData] = useState<EventData | null>(null);
//   const [selectedEvent, setSelectedEvent] = useState<number>();
//   const [selectedTicket, setSelectedTicket] = useState<string>("all");
//   const [availableTickets, setAvailableTickets] = useState<{ value: string; label: string }[]>([{ value: "all", label: "Semua Tiket" }]);
//   const [transactionStatus, setTransactionStatus] = useState<TransactionStatusResponse[]>();
//   const [loading, setLoading] = useListState<string>();
//   const [loadingEventData, setLoadingEventData] = useState(false);
//   const [transactionSegment, setTransactionSegment] = useState<string>("all");
//   const [selectedStatus, setSelectedStatus] = useState<string>("all");
//   const user = useLoggedUser();

//   const [page, setPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);
//   const [slug, setSlug] = useState<string>("");
//   const [selectedTab, setSelectedTab] = useState<string>("transaksi");
//   const [searchValue, setSearchValue] = useState<string>("");
//   const [viewModalOpen, setViewModalOpen] = useState(false);
//   const [selectedTransaction, setSelectedTransaction] = useState<TransactionListResponse | null>(null);

//   // State untuk CRUD Voucher
//   const [vouchers, setVouchers] = useState([
//     { id: 1, kode: "DISKON50", namaPemesan: "John Doe", email: "john@example.com", status: "Terpakai", tanggalPakai: "2024-01-15" },
//     { id: 2, kode: "SALE30", namaPemesan: "Jane Smith", email: "jane@example.com", status: "Aktif", tanggalPakai: "-" },
//   ]);
//   const [voucherModalOpen, setVoucherModalOpen] = useState(false);
//   const [voucherForm, setVoucherForm] = useState({
//     id: null as number | null,
//     kode: "",
//     namaPemesan: "",
//     email: "",
//     status: "Aktif",
//     tanggalPakai: "",
//   });
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [voucherToDelete, setVoucherToDelete] = useState<number | null>(null);
//   const [searchVoucher, setSearchVoucher] = useState<string>("");

//   useEffect(() => {
//     setIsr(true);
//   }, []);

//   useDidUpdate(() => {
//     getEvent();
//   }, [isr]);

//   useDidUpdate(() => {
//     getData();
//   }, [selectedEvent]);

//   useDidUpdate(() => {
//     if (selectedEvent && eventList) {
//       const currentEvent = eventList.find((e) => e.id === selectedEvent);
//       if (currentEvent?.has_event_ticket?.length) {
//         const ticketsArray = currentEvent.has_event_ticket.map((ticket) => ({
//           value: String(ticket.id),
//           label: ticket.name,
//         }));
//         setAvailableTickets([{ value: "all", label: "Semua Tiket" }, ...ticketsArray]);
//       } else {
//         setAvailableTickets([{ value: "all", label: "Semua Tiket" }]);
//       }
//     }
//   }, [selectedEvent, eventList]);

//   const getEventData = async () => {
//     setLoadingEventData(true);
//     try {
//       const response = await axios.get(`${config.wsUrl}event-view-list-by-slug/${slug}`);
//       if (response && response.data) {
//         setEventData(response.data);
//         console.log(response.data, "Event data loaded");
//       }
//     } catch (error) {
//       console.error("Error fetching event data:", error);
//     } finally {
//       setLoadingEventData(false);
//     }
//   };

//   useEffect(() => {
//     if (slug) {
//       getEventData();
//     }
//   }, [slug]);

//   const getEvent = async () => {
//     await fetch<any, EventListResponse[]>({
//       url: "event",
//       method: "GET",
//       before: () => setLoading.append(""),
//       success: ({ data }) => {
//         if (data?.length) {
//           const _data = data.filter((e) => parseInt(e.creator_id) == user?.has_creator?.id);
//           setEventList(_data);
//           if (_data.length > 0) {
//             setSelectedEvent(_data[0].id);
//             const selectedEventSlug = _data[0].slug || "";
//             setSlug(selectedEventSlug);
//           }
//         }
//       },
//       complete: () => setLoading.filter((e) => e != ""),
//     });

//     await fetch<any, any>({
//       url: "transaction-statuses",
//       method: "GET",
//       before: () => setLoading.append(""),
//       success: (_data) => {
//         const data = _data as TransactionStatusResponse[];
//         if (data?.length) {
//           setTransactionStatus(data);
//         }
//       },
//       complete: () => setLoading.filter((e) => e != ""),
//     });
//   };

//   const getData = async () => {
//     if (!selectedEvent) return;

//     console.log("Fetching data for event:", selectedEvent);

//     await fetch<any, TransactionListResponse[]>({
//       url: `list-transaction-by-event?event_id=${selectedEvent}`,
//       method: "GET",
//       before: () => setLoading.append("getdata"),
//       success: ({ data }) => {
//         if (data) {
//           const dataArray = Array.isArray(data) ? data : [];
//           setDataList(dataArray);
//         } else {
//           setDataList([]);
//         }
//       },
//       complete: () => setLoading.filter((e) => e != "getdata"),
//     });

//     await fetch<any, TransactionListResponse[]>({
//       url: `checkin-list/${selectedEvent}`,
//       method: "GET",
//       before: () => setLoading.append("getdata"),
//       success: () => {},
//       complete: () => setLoading.filter((e) => e != "getdata"),
//     });

//     await fetch<any, EticketListResponse[]>({
//       url: `eticket/showcheckin/${selectedEvent}`,
//       method: "GET",
//       before: () => setLoading.append("getdata"),
//       success: (data) => data && setDataListEticket(data as EticketListResponse[]),
//       complete: () => setLoading.filter((e) => e != "getdata"),
//     });
//   };

//   const listTransaksi = useMemo(() => {
// console.log("=== DEBUG FILTERING ===");
//   console.log("Total data from API:", dataList?.length || 0);

//   if (!Array.isArray(dataList)) {
//     console.log("dataList is not an array");
//     return [];
//   }

//   console.log("transactionSegment value:", transactionSegment);
//   let filteredData = dataList.filter((e) =>
//     (transactionSegment === "all" ? true : e.type_transaction === transactionSegment)
//   );
//   console.log("After segment filter ('all' or specific):", filteredData.length);

//   // Filter tiket
//   console.log("selectedTicket value:", selectedTicket);
//   if (selectedTicket !== "all") {
//     const selectedTicketId = parseInt(selectedTicket);
//     filteredData = filteredData.filter((transaction) => {
//       const hasTicket = transaction.tickets?.some((ticket) =>
//         parseInt(ticket.event_ticket_id) === selectedTicketId
//       );
//       return hasTicket;
//     });
//     console.log("After ticket filter:", filteredData.length);
//   }

//   // Filter status
//   console.log("selectedStatus value:", selectedStatus);
//   if (selectedStatus !== "all") {
//     const statusId = parseInt(selectedStatus);
//     filteredData = filteredData.filter((transaction) =>
//       transaction.transaction_status_id === statusId
//     );
//     console.log("After status filter:", filteredData.length);
//   }

//   // Filter pencarian
//   console.log("searchValue value:", searchValue);
//   if (searchValue) {
//     const searchTerm = searchValue.toLowerCase();
//     filteredData = filteredData.filter((transaction) => {
//       const invoiceNo = transaction.invoice_no?.toLowerCase() || "";
//       const email = transaction.identities?.find((id) => id.is_pemesan == 1)?.email?.toLowerCase() || "";
//       const name = transaction.identities?.find((id) => id.is_pemesan == 1)?.full_name?.toLowerCase() || "";

//       const matches = invoiceNo.includes(searchTerm) || email.includes(searchTerm) || name.includes(searchTerm);
//       return matches;
//     });
//     console.log("After search filter:", filteredData.length);
//   }

//   console.log("=== END DEBUG ===");
//   console.log("Final result count:", filteredData.length);

//     return filteredData.map((e) => {
//       // Cari nama tiket dari transaksi
//       let ticketName = "-";
//       let ticketPrice = 0;
//       const identity = e.identities?.find((id) => id.is_pemesan == 1);

//       // Ambil data tiket dari properti tickets
//       if (e.tickets && e.tickets.length > 0) {
//         const ticketNames = e.tickets.map((ticket) => ticket.has_event_ticket?.name || "-");
//         ticketName = ticketNames.join(", ");

//         // Hitung total harga tiket (price * qty) - HANYA TIKET
//         ticketPrice = e.tickets.reduce((sum, ticket) => {
//           return sum + (ticket.price || 0) * (ticket.qty_ticket || 0);
//         }, 0);
//       }

//       return {
//         ...e, // Simpan data asli untuk akses di action
//         Nama: identity?.full_name || "-",
//         Email: identity?.email ?? "-",
//         "No. Invoice": e.invoice_no,
//         "Nama Tiket": ticketName,
//         "Harga Tiket": `Rp ${ticketPrice.toLocaleString("id-ID")}`, // HANYA Harga Tiket, tidak termasuk merch
//         Status: (
//           <Badge className={`[&_*]:!text-[12px] [&_*]:!font-[600]`} size="sm" color={transactionStatus?.find((z) => z.id == e.transaction_status_id)?.bgcolor}>
//             {transactionStatus?.find((z) => z.id == e.transaction_status_id)?.name}
//           </Badge>
//         ),
//         Action: (
//           <Group gap="xs">
//             <ActionIcon
//               color="blue"
//               variant="subtle"
//               onClick={() => {
//                 setSelectedTransaction(e);
//                 setViewModalOpen(true);
//               }}
//             >
//               <FontAwesomeIcon icon={faEye} size="sm" />
//             </ActionIcon>
//           </Group>
//         ),
//       };
//     });
//   }, [dataList, transactionSegment, transactionStatus, selectedTicket, selectedStatus, searchValue]);

//   // Statistik untuk tab Data Penjualan
//   const salesStatistics = useMemo(() => {
//     const filtered = listTransaksi;

//     // Hitung total tiket yang sudah dibayar (Verified)
//     const totalTickets = dataList.reduce((sum, transaction) => {
//       if (transaction.payment_status === "Verified" && transaction.tickets) {
//         return sum + transaction.tickets.reduce((ticketSum, ticket) => ticketSum + (ticket.qty_ticket || 0), 0);
//       }
//       return sum;
//     }, 0);

//     const pendingTransactions = eventData?.total_unpaid || 0;

//     // Hitung total checkin dari data eticket
//     const totalCheckin = dataListEticket?.filter((e) => Boolean(e.is_checkin)).length || 0;

//     return {
//       totalSales: eventData?.total_price_sell_online || 0,
//       pendingTransactions,
//       totalTickets,
//       totalTransactions: filtered.length,
//       totalCheckin,
//     };
//   }, [listTransaksi, eventData, dataList, dataListEticket]);

//   const paginatedListTransaksi = useMemo(() => {
//     const startIndex = (page - 1) * itemsPerPage;
//     const endIndex = startIndex + itemsPerPage;
//     return listTransaksi.slice(startIndex, endIndex);
//   }, [listTransaksi, page, itemsPerPage]);

//   const totalPages = Math.ceil(listTransaksi.length / itemsPerPage);

//   const exportToExcel = () => {
//     if (!listTransaksi || listTransaksi.length === 0) {
//       alert("Tidak ada data untuk diexport");
//       return;
//     }

//     try {
//       const headers = ["No", "Nama", "Email", "No. Invoice", "Nama Tiket", "Harga Tiket", "Status"];
//       const csvRows = [
//         headers.join(","),
//         ...listTransaksi.map((item, index) => {
//           let statusText = "Unknown";
//           if (item.Status?.props?.children) {
//             statusText = item.Status.props.children;
//           }

//           const ticketName = item["Nama Tiket"] || "-";
//           // Remove "Rp " from the price for cleaner export
//           const ticketPrice = item["Harga Tiket"]?.replace("Rp ", "") || "0";

//           return [index + 1, `"${item.Nama}"`, `"${item.Email}"`, `"${item["No. Invoice"]}"`, `"${ticketName}"`, ticketPrice, `"${statusText}"`].join(",");
//         }),
//       ];

//       const csvContent = csvRows.join("\n");
//       const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       const timestamp = new Date().toISOString().split("T")[0];
//       const eventName = eventList?.find((e) => e.id === selectedEvent)?.name || "event";

//       link.href = url;
//       link.download = `report-${eventName}-${timestamp}.csv`;
//       link.style.display = "none";
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error("Export error:", error);
//       alert("Terjadi kesalahan saat mengeksport data");
//     }
//   };

//   const listPemesan = useMemo(() => {
//     if (!Array.isArray(dataList)) return [];

//     return dataList
//       ?.filter((e) => e.payment_status == "Verified")
//       .flatMap((e) => e.identities || [])
//       .map((e) => ({
//         "No. Identitas": e.nik,
//         "Nama Pemesan": e.full_name,
//         Email: e.email,
//         "No. Telepon": e.no_telp,
//         "Tanggal Dibuat": moment(e.created_at).format("HH:mm:ss DD MMM YYYY"),
//       }));
//   }, [dataList]);

//   const listCheckin = useMemo(() => {
//     if (!Array.isArray(dataListEticket)) return [];

//     return dataListEticket
//       ?.filter((e) => Boolean(e.is_checkin))
//       .map((e) => ({
//         Eticket: e.eticket_number,
//         "Waktu Checkin": moment(e.checkin_date).format("HH:mm:ss DD MMM YYYY"),
//       }));
//   }, [dataListEticket]);

//   const filteredVouchers = useMemo(() => {
//     if (!searchVoucher) return vouchers;

//     const searchTerm = searchVoucher.toLowerCase();
//     return vouchers.filter(
//       (voucher) => voucher.kode.toLowerCase().includes(searchTerm) || voucher.namaPemesan.toLowerCase().includes(searchTerm) || voucher.email.toLowerCase().includes(searchTerm) || voucher.status.toLowerCase().includes(searchTerm),
//     );
//   }, [vouchers, searchVoucher]);

//   const listVoucher = useMemo(() => {
//     return filteredVouchers.map((voucher) => ({
//       ...voucher,
//       "Kode Voucher": voucher.kode,
//       "Nama Pemesan": voucher.namaPemesan,
//       Email: voucher.email,
//       Status: <Badge color={voucher.status === "Aktif" ? "green" : "orange"}>{voucher.status}</Badge>,
//       "Tanggal Pakai": voucher.tanggalPakai,
//       Action: (
//         <Group gap="xs">
//           <ActionIcon color="blue" variant="subtle" onClick={() => handleEditVoucher(voucher)}>
//             <FontAwesomeIcon icon={faPencil} size="sm" />
//           </ActionIcon>
//           <ActionIcon color="red" variant="subtle" onClick={() => handleDeleteClick(voucher.id)}>
//             <FontAwesomeIcon icon={faTrash} size="sm" />
//           </ActionIcon>
//         </Group>
//       ),
//     }));
//   }, [filteredVouchers]);

//   // Fungsi CRUD Voucher
//   const handleAddVoucher = () => {
//     setVoucherForm({
//       id: null,
//       kode: "",
//       namaPemesan: "",
//       email: "",
//       status: "Aktif",
//       tanggalPakai: "",
//     });
//     setVoucherModalOpen(true);
//   };

//   const handleEditVoucher = (voucher: any) => {
//     setVoucherForm({
//       id: voucher.id,
//       kode: voucher.kode,
//       namaPemesan: voucher.namaPemesan,
//       email: voucher.email,
//       status: voucher.status,
//       tanggalPakai: voucher.tanggalPakai,
//     });
//     setVoucherModalOpen(true);
//   };

//   const handleSaveVoucher = () => {
//     if (voucherForm.id) {
//       // Update voucher
//       setVouchers(vouchers.map((v) => (v.id === voucherForm.id ? ({ ...voucherForm, id: voucherForm.id } as any) : v)));
//     } else {
//       // Add new voucher
//       const newId = Math.max(...vouchers.map((v) => v.id)) + 1;
//       setVouchers([...vouchers, { ...voucherForm, id: newId }]);
//     }
//     setVoucherModalOpen(false);
//   };

//   const handleDeleteClick = (id: number) => {
//     setVoucherToDelete(id);
//     setDeleteModalOpen(true);
//   };

//   const handleDeleteVoucher = () => {
//     if (voucherToDelete) {
//       setVouchers(vouchers.filter((v) => v.id !== voucherToDelete));
//       setDeleteModalOpen(false);
//       setVoucherToDelete(null);
//     }
//   };

//   if (!isr) return <></>;

//   return (
//     <div className={`p-[30px_20px] text-black flex flex-col gap-[25px]`}>
//       <Flex gap={20} justify="space-between" align="center">
//         <Stack gap={0}>
//           <Title order={1} size="h2">
//             Report Event
//           </Title>
//           <Text size="sm" c="gray">
//             Halaman Report Event Anda
//           </Text>
//         </Stack>
//       </Flex>

//       <Flex gap={20} justify="flex-end" align="center">
//         <Flex align="center" gap={10}>
//           <Text size="sm">Pilih Event</Text>
//           <Select
//             value={String(selectedEvent)}
//             data={eventList?.map((e) => ({ value: String(e.id), label: e.name }))}
//             onChange={(e) => {
//               if (e) {
//                 const selectedId = parseInt(e);
//                 setSelectedEvent(selectedId);
//                 setSelectedTicket("all");
//                 setSelectedStatus("all");
//                 setPage(1);
//                 setSearchValue("");

//                 const selectedEventItem = eventList?.find((item) => item.id === selectedId);
//                 if (selectedEventItem?.slug) {
//                   setSlug(selectedEventItem.slug);
//                 }
//               }
//             }}
//             placeholder="Pilih event"
//             style={{ width: 200 }}
//           />
//         </Flex>

//         <Flex align="center" gap={10}>
//           <Text size="sm">Pilih Tiket</Text>
//           <Select
//             value={selectedTicket}
//             data={availableTickets}
//             onChange={(value) => {
//               if (value) {
//                 setSelectedTicket(value);
//                 setPage(1);
//               }
//             }}
//             placeholder="Pilih tiket"
//             style={{ width: 200 }}
//             disabled={availableTickets.length <= 1}
//           />
//         </Flex>

//         <Button onClick={exportToExcel} variant="outline" leftSection={<FontAwesomeIcon icon={faDownload} />} disabled={!listTransaksi || listTransaksi.length === 0}>
//           Export Excel
//         </Button>
//       </Flex>

//       {/* Tabs Container */}
//       <Card className={`!overflow-auto`} p={20} withBorder>
//         {/* Statistics Cards - Tampil di semua tab (tetap statistik Data Penjualan) */}
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
//           {/* Card 1: Total Penjualan */}
//           {/* <div className="bg-white border border-light-grey rounded-xl p-4 shadow-xs hover:shadow-sm transition-shadow duration-200">
//             <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Penjualan</h3>
//             <p className="text-lg font-semibold mt-1 text-gray-800">Rp {salesStatistics.totalSales.toLocaleString("id-ID")}</p>
//           </div> */}

//           {/* Card 2: Transaksi Pending */}
//           <div className="bg-white border border-light-grey rounded-xl p-4 shadow-xs hover:shadow-sm transition-shadow duration-200">
//             <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Transaksi Pending</h3>
//             <p className="text-lg font-semibold mt-1 text-gray-800">{salesStatistics.pendingTransactions} transaksi</p>
//           </div>

//           {/* Card 3: Total Tiket */}
//           <div className="bg-white border border-light-grey rounded-xl p-4 shadow-xs hover:shadow-sm transition-shadow duration-200">
//             <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Tiket</h3>
//             <p className="text-lg font-semibold mt-1 text-gray-800">{salesStatistics.totalTickets} tiket</p>
//           </div>

//           {/* Card 4: Total Checkin */}
//           <div className="bg-white border border-light-grey rounded-xl p-4 shadow-xs hover:shadow-sm transition-shadow duration-200">
//             <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Checkin</h3>
//             <p className="text-lg font-semibold mt-1 text-gray-800">{salesStatistics.totalCheckin} checkin</p>
//           </div>

//           {/* Card 5: Total Transaksi */}
//           <div className="bg-white border border-light-grey rounded-xl p-4 shadow-xs hover:shadow-sm transition-shadow duration-200">
//             <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Transaksi</h3>
//             <p className="text-lg font-semibold mt-1 text-gray-800">{salesStatistics.totalTransactions} transaksi</p>
//           </div>
//         </div>

//         {/* Tabs Navigation */}
//         <div className="mb-6">
//           <div className="flex border-b border-gray-200">
//             <button
//               className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
//                 selectedTab === "transaksi" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
//               }`}
//               onClick={() => setSelectedTab("transaksi")}
//             >
//               Data Penjualan
//             </button>
//             <button
//               className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
//                 selectedTab === "pemesan" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
//               }`}
//               onClick={() => setSelectedTab("pemesan")}
//             >
//               Data Pemesan
//             </button>
//             <button
//               className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
//                 selectedTab === "checkin" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
//               }`}
//               onClick={() => setSelectedTab("checkin")}
//             >
//               Data Checkin
//             </button>
//             <button
//               className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
//                 selectedTab === "voucher" ? "border-blue-500 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
//               }`}
//               onClick={() => setSelectedTab("voucher")}
//             >
//               Data Voucher
//             </button>
//           </div>
//         </div>

//         {/* Tab Content - Data Penjualan */}
//         {selectedTab === "transaksi" && (
//           <div className="pt-4">
//             <Flex justify="space-between" align="center" mb="md" wrap="wrap" gap="md">
//               <Flex gap="md" align="center" wrap="wrap">
//                 <SegmentedControl
//                   value={transactionSegment}
//                   onChange={(e) => {
//                     setTransactionSegment(e);
//                     setPage(1);
//                   }}
//                   data={[
//                     { label: "All", value: "all" },
//                     { label: "Online", value: "online" },
//                     { label: "Offline", value: "offline" },
//                   ]}
//                   radius="xl"
//                   color="#0b387c"
//                 />

//                 <Select
//                   placeholder="Filter Status"
//                   value={selectedStatus}
//                   onChange={(value) => {
//                     if (value) {
//                       setSelectedStatus(value);
//                       setPage(1);
//                     }
//                   }}
//                   data={[
//                     { value: "all", label: "Semua Status" },
//                     ...(transactionStatus?.map((status) => ({
//                       value: String(status.id),
//                       label: status.name,
//                     })) || []),
//                   ]}
//                   style={{ width: 200 }}
//                   leftSection={<FontAwesomeIcon icon={faFilter} size="sm" />}
//                 />
//               </Flex>
//             </Flex>

//             <TableData
//               loading={loading.includes("getdata")}
//               tablekey="transaksi"
//               withRowIndex
//               data={paginatedListTransaksi}
//               mapData={(e) => ({
//                 Nama: e.Nama,
//                 Email: e.Email,
//                 "No. Invoice": e["No. Invoice"],
//                 "Nama Tiket": e["Nama Tiket"],
//                 "Harga Tiket": e["Harga Tiket"],
//                 Status: e.Status,
//                 Action: e.Action,
//               })}
//             />

//             {listTransaksi.length > 0 && (
//               <Flex justify="space-between" align="center" mt="md">
//                 <Text size="sm" c="dimmed">
//                   Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, listTransaksi.length)} of {listTransaksi.length} entries
//                 </Text>
//                 <Pagination value={page} onChange={setPage} total={totalPages} radius="md" size="sm" withEdges />
//               </Flex>
//             )}
//           </div>
//         )}

//         {/* Tab Content - Data Pemesan */}
//         {selectedTab === "pemesan" && (
//           <div className="pt-4">
//             <Flex justify="space-between" align="center" mb="md">
//               {/* Input search bisa ditambahkan di sini jika diperlukan */}
//             </Flex>
//             <Box mt={20}>
//               <TableData loading={loading.includes("getdata")} tablekey="pemesan" withRowIndex data={listPemesan} mapData={(e) => ({ ...e })} />
//             </Box>
//           </div>
//         )}

//         {/* Tab Content - Data Checkin */}
//         {selectedTab === "checkin" && (
//           <div className="pt-4">
//             <Flex justify="space-between" align="center" mb="md">
//               {/* Input search bisa ditambahkan di sini jika diperlukan */}
//             </Flex>
//             <Box mt={20}>
//               <TableData loading={loading.includes("getdata")} tablekey="checkin" withRowIndex data={listCheckin} mapData={(e) => ({ ...e })} />
//             </Box>
//           </div>
//         )}

//         {/* Tab Content - Data Voucher */}
//         {selectedTab === "voucher" && (
//           <div className="pt-4">
//             <Flex justify="space-between" align="center" mb="md">
//               <Input placeholder="Cari Voucher" value={searchVoucher} onChange={(e) => setSearchVoucher(e.target.value)} style={{ width: 300 }} leftSection={<FontAwesomeIcon icon={faSearch} size="sm" />} />
//               <Button onClick={handleAddVoucher} leftSection={<FontAwesomeIcon icon={faPlus} />}>
//                 Tambah Voucher
//               </Button>
//             </Flex>
//             <Box mt={20}>
//               <TableData
//                 loading={loading.includes("getdata")}
//                 tablekey="voucher"
//                 withRowIndex
//                 data={listVoucher}
//                 mapData={(e) => ({
//                   "Kode Voucher": e["Kode Voucher"],
//                   "Nama Pemesan": e["Nama Pemesan"],
//                   Email: e["Email"],
//                   Status: e["Status"],
//                   "Tanggal Pakai": e["Tanggal Pakai"],
//                   Action: e["Action"],
//                 })}
//               />
//             </Box>
//           </div>
//         )}
//       </Card>

//       {/* Modal untuk Tambah/Edit Voucher */}
//       <Modal opened={voucherModalOpen} onClose={() => setVoucherModalOpen(false)} title={voucherForm.id ? "Edit Voucher" : "Tambah Voucher"} size="md">
//         <Stack gap="md">
//           <TextInput label="Kode Voucher" placeholder="Masukkan kode voucher" value={voucherForm.kode} onChange={(e) => setVoucherForm({ ...voucherForm, kode: e.target.value })} required />
//           <TextInput label="Nama Pemesan" placeholder="Masukkan nama pemesan" value={voucherForm.namaPemesan} onChange={(e) => setVoucherForm({ ...voucherForm, namaPemesan: e.target.value })} required />
//           <TextInput label="Email" placeholder="Masukkan email" value={voucherForm.email} onChange={(e) => setVoucherForm({ ...voucherForm, email: e.target.value })} required />
//           <Select
//             label="Status"
//             value={voucherForm.status}
//             onChange={(value) => setVoucherForm({ ...voucherForm, status: value || "Aktif" })}
//             data={[
//               { value: "Aktif", label: "Aktif" },
//               { value: "Terpakai", label: "Terpakai" },
//             ]}
//           />
//           <TextInput label="Tanggal Pakai" placeholder="YYYY-MM-DD" value={voucherForm.tanggalPakai} onChange={(e) => setVoucherForm({ ...voucherForm, tanggalPakai: e.target.value })} />
//           <Flex justify="flex-end" gap="md">
//             <Button variant="outline" onClick={() => setVoucherModalOpen(false)}>
//               Batal
//             </Button>
//             <Button onClick={handleSaveVoucher}>{voucherForm.id ? "Update" : "Simpan"}</Button>
//           </Flex>
//         </Stack>
//       </Modal>

//       {/* Modal Konfirmasi Hapus */}
//       <Modal opened={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Konfirmasi Hapus" size="sm">
//         <Stack gap="md">
//           <Text>Apakah Anda yakin ingin menghapus voucher ini?</Text>
//           <Flex justify="flex-end" gap="md">
//             <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
//               Batal
//             </Button>
//             <Button color="red" onClick={handleDeleteVoucher}>
//               Hapus
//             </Button>
//           </Flex>
//         </Stack>
//       </Modal>

//       {/* Modal View Detail Transaksi */}
//       <Modal
//         opened={viewModalOpen}
//         onClose={() => setViewModalOpen(false)}
//         title={
//           <Flex align="center" gap="sm">
//             <FontAwesomeIcon icon={faReceipt} color="white" />
//             <Text fw={600} c="white">
//               Detail Transaksi
//             </Text>
//           </Flex>
//         }
//         size="lg"
//         radius="md"
//         styles={{
//           header: {
//             backgroundColor: "#0b387c",
//             color: "white",
//             margin: 0,
//             borderTopLeftRadius: "8px",
//             borderTopRightRadius: "8px",
//             padding: "16px 20px",
//           },
//           content: {
//             padding: 0,
//           },
//           title: {
//             fontSize: "16px",
//             fontWeight: 600,
//             color: "white",
//             flex: 1,
//           },
//           close: {
//             color: "white",
//             marginRight: "4px",
//           },
//           body: {
//             padding: "20px",
//           },
//         }}
//         closeButtonProps={{
//           "aria-label": "Close modal",
//           style: {
//             backgroundColor: "transparent",
//           },
//         }}
//       >
//         {selectedTransaction && (
//           <Stack gap="lg">
//             {/* Header Info Transaksi */}
//             <Card withBorder shadow="sm" radius="md" p="lg">
//               <Stack gap="xs">
//                 <Flex justify="space-between" align="center">
//                   <Text fw={600} size="sm" c="dimmed">
//                     No. Invoice
//                   </Text>
//                   <Text fw={600} size="lg" className="font-mono">
//                     {selectedTransaction.invoice_no}
//                   </Text>
//                 </Flex>
//                 <Flex justify="space-between" align="center">
//                   <Text fw={600} size="sm" c="dimmed">
//                     Status
//                   </Text>
//                   <Badge size="lg" color={transactionStatus?.find((z) => z.id == selectedTransaction.transaction_status_id)?.bgcolor} radius="sm">
//                     {transactionStatus?.find((z) => z.id == selectedTransaction.transaction_status_id)?.name}
//                   </Badge>
//                 </Flex>
//               </Stack>
//             </Card>

//             {/* Info Pembeli */}
//             <Card withBorder shadow="sm" radius="md" p="lg">
//               <Text fw={600} size="md" mb="md">
//                 Informasi Pembeli
//               </Text>
//               <Stack gap="sm">
//                 <Flex justify="space-between">
//                   <Text fw={500} size="sm">
//                     Nama
//                   </Text>
//                   <Text>{selectedTransaction.identities?.find((id) => id.is_pemesan == 1)?.full_name || "-"}</Text>
//                 </Flex>
//                 <Flex justify="space-between">
//                   <Text fw={500} size="sm">
//                     Email
//                   </Text>
//                   <Text>{selectedTransaction.identities?.find((id) => id.is_pemesan == 1)?.email || "-"}</Text>
//                 </Flex>
//                 <Flex justify="space-between">
//                   <Text fw={500} size="sm">
//                     Tipe Transaksi
//                   </Text>
//                   <Badge color={selectedTransaction.type_transaction === "online" ? "blue" : "orange"} variant="light">
//                     {selectedTransaction.type_transaction?.toUpperCase()}
//                   </Badge>
//                 </Flex>
//               </Stack>
//             </Card>

//             {/* Detail Harga */}
//             <Card withBorder shadow="sm" radius="md" p="lg">
//               <Text fw={600} size="md" mb="md">
//                 Ringkasan Pembayaran
//               </Text>
//               <Stack gap="sm">
//                 <Flex justify="space-between">
//                   <Text fw={500} size="sm">
//                     Tanggal Transaksi
//                   </Text>
//                   <Text>{selectedTransaction.payment_date ? moment(selectedTransaction.payment_date).format("DD MMM YYYY HH:mm:ss") : "-"}</Text>
//                 </Flex>
//                 <Flex justify="space-between">
//                   <Text fw={500} size="sm">
//                     Total Pembayaran
//                   </Text>
//                   <Text fw={700} size="lg" c="blue">
//                     Rp {(selectedTransaction.total_price || 0).toLocaleString("id-ID")}
//                   </Text>
//                 </Flex>
//               </Stack>
//             </Card>

//             {/* Accordion untuk Detail Tiket dan Merch */}
//             <Accordion
//               variant="separated"
//               radius="md"
//               chevron={<FontAwesomeIcon icon={faChevronDown} />}
//               styles={{
//                 chevron: {
//                   "&[data-rotate]": {
//                     transform: "rotate(-180deg)",
//                   },
//                 },
//               }}
//             >
//               {/* Detail Tiket */}
//               {selectedTransaction.tickets && selectedTransaction.tickets.length > 0 && (
//                 <Accordion.Item value="tickets">
//                   <Accordion.Control icon={<FontAwesomeIcon icon={faTicketAlt} />}>
//                     <Flex align="center" gap="sm">
//                       <Text fw={600}>Detail Tiket</Text>
//                       <Badge size="sm" color="blue" variant="light">
//                         {selectedTransaction.tickets.length} item
//                       </Badge>
//                     </Flex>
//                   </Accordion.Control>
//                   <Accordion.Panel>
//                     <Stack gap="md">
//                       {selectedTransaction.tickets.map((ticket, index) => (
//                         <Card key={index} withBorder radius="sm" p="md" style={{ borderLeft: "4px solid #228be6" }}>
//                           <Flex justify="space-between" align="start" mb="xs">
//                             <div>
//                               <Text fw={600} size="sm">
//                                 {ticket.has_event_ticket?.name || "Tiket"}
//                               </Text>
//                               <Text size="xs" c="dimmed">
//                                 Qty: {ticket.qty_ticket} tiket
//                               </Text>
//                             </div>
//                             <Badge color="blue" variant="light">
//                               Rp {(ticket.price || 0).toLocaleString("id-ID")}
//                             </Badge>
//                           </Flex>
//                           <Flex justify="space-between" align="center">
//                             <Text size="sm" c="dimmed">
//                               Subtotal
//                             </Text>
//                             <Text fw={600} size="sm">
//                               Rp {((ticket.price || 0) * (ticket.qty_ticket || 0)).toLocaleString("id-ID")}
//                             </Text>
//                           </Flex>
//                         </Card>
//                       ))}
//                     </Stack>
//                   </Accordion.Panel>
//                 </Accordion.Item>
//               )}

//               {/* Detail Merch */}
//               {selectedTransaction.transaction_merches && selectedTransaction.transaction_merches.length > 0 && (
//                 <Accordion.Item value="merch">
//                   <Accordion.Control icon={<FontAwesomeIcon icon={faTshirt} />}>
//                     <Flex align="center" gap="sm">
//                       <Text fw={600}>Detail Merchandise</Text>
//                       <Badge size="sm" color="green" variant="light">
//                         {selectedTransaction.transaction_merches.length} item
//                       </Badge>
//                     </Flex>
//                   </Accordion.Control>
//                   <Accordion.Panel>
//                     <Stack gap="md">
//                       {selectedTransaction.transaction_merches.map((merch: any, index: number) => (
//                         <Card key={index} withBorder radius="sm" p="md" style={{ borderLeft: "4px solid #40c057" }}>
//                           <Flex justify="space-between" align="start" mb="xs">
//                             <div>
//                               <Text fw={600} size="sm">
//                                 Merch {index + 1}
//                                 {merch.product_variant?.varian_name && (
//                                   <Badge size="xs" color="gray" ml="sm">
//                                     {merch.product_variant.varian_name}
//                                   </Badge>
//                                 )}
//                               </Text>
//                               <Text size="xs" c="dimmed">
//                                 Qty: {merch.qty} pcs
//                               </Text>
//                             </div>
//                             <Badge color="green" variant="light">
//                               Rp {parseFloat(merch.price || "0").toLocaleString("id-ID")}
//                             </Badge>
//                           </Flex>

//                           {merch.product_variant && (
//                             <Flex gap="md" mb="xs">
//                               <Badge size="xs" color="gray" variant="outline">
//                                 SKU: {merch.product_variant.sku || "-"}
//                               </Badge>
//                             </Flex>
//                           )}

//                           <Flex justify="space-between" align="center">
//                             <div>
//                               <Text size="sm" c="dimmed">
//                                 Subtotal
//                               </Text>
//                               {merch.noted && (
//                                 <Text size="xs" c="dimmed" mt={4}>
//                                   Catatan: {merch.noted}
//                                 </Text>
//                               )}
//                             </div>
//                             <Text fw={600} size="sm">
//                               Rp {(parseFloat(merch.price || "0") * (merch.qty || 0)).toLocaleString("id-ID")}
//                             </Text>
//                           </Flex>
//                         </Card>
//                       ))}
//                     </Stack>
//                   </Accordion.Panel>
//                 </Accordion.Item>
//               )}
//             </Accordion>

//             {/* Ringkasan Total */}
//             <Card withBorder shadow="sm" radius="md" p="lg" bg="blue.0">
//               <Stack gap="xs">
//                 {/* Subtotal Tiket */}
//                 {selectedTransaction.tickets && selectedTransaction.tickets.length > 0 && (
//                   <Flex justify="space-between">
//                     <Text fw={500} size="sm">
//                       Subtotal Tiket
//                     </Text>
//                     <Text fw={600} size="sm">
//                       Rp {selectedTransaction.tickets.reduce((sum, ticket) => sum + (ticket.price || 0) * (ticket.qty_ticket || 0), 0).toLocaleString("id-ID")}
//                     </Text>
//                   </Flex>
//                 )}

//                 {/* Subtotal Merch */}
//                 {selectedTransaction.transaction_merches && selectedTransaction.transaction_merches.length > 0 && (
//                   <Flex justify="space-between">
//                     <Text fw={500} size="sm">
//                       Subtotal Merch
//                     </Text>
//                     <Text fw={600} size="sm">
//                       Rp {selectedTransaction.transaction_merches.reduce((sum, merch) => sum + parseFloat(merch.price || "0") * (merch.qty || 0), 0).toLocaleString("id-ID")}
//                     </Text>
//                   </Flex>
//                 )}

//                 {/* Total Keseluruhan */}
//                 <Flex justify="space-between" align="center" pt="xs" style={{ borderTop: "1px solid #dee2e6" }}>
//                   <Text fw={700} size="lg">
//                     Total Transaksi
//                   </Text>
//                   <Text fw={800} size="xl" c="blue">
//                     Rp {(selectedTransaction.total_price || 0).toLocaleString("id-ID")}
//                   </Text>
//                 </Flex>
//               </Stack>
//             </Card>
//           </Stack>
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default Merch;

import { Badge, Box, Card, Flex, Select, Stack, Text, Title, Pagination, Button, SegmentedControl, Input, ActionIcon, Modal, Group, Accordion, Table, Divider, TextInput, Tooltip, Menu } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { notifications } from "@mantine/notifications";
import React, { useEffect, useMemo, useState } from "react";
import { useDidUpdate, useListState } from "@mantine/hooks";
import moment from "moment";
import Cookies from "js-cookie";
import { EticketListResponse, EventListResponse, TransactionListResponse, TransactionStatusResponse, EventData } from "./type";
import useLoggedUser from "@/utils/useLoggedUser";
import axios from "axios";
import config from "@/Config";
import { useTranslation } from "react-i18next";
import TableSkeleton from "@/components/TableSkeleton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faEye, faFilter, faTicketAlt, faTshirt, faChevronDown, faReceipt, faSearch, faMoneyBillWave, faQrcode, faArrowsRotate, faFileExcel, faChartPie, faPencil, faSave, faCopy, faCheckCircle, faUser, faEnvelope, faGlobe, faWallet, faPrint, faFileLines, faInfoCircle, faArrowLeft, faPhone } from "@fortawesome/free-solid-svg-icons";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { useRouter } from "next/router";
import * as XLSX from "xlsx";

// Definisikan tipe untuk metode pembayaran
type PaymentMethodInfo = {
  label: string;
  icon: IconDefinition | null;
  color: string;
} | null;

// Lokasi tiket tour: utamakan field eksplisit bila backend mengirimnya,
// selain itu parse dari nama tiket (mis. "VIP - Jakarta" -> "Jakarta",
// "VIP (Jakarta)" -> "Jakarta", "VIP Jakarta" -> "Jakarta").
const getTicketLocation = (ticket: any): string => {
  const eventTicket = ticket?.has_event_ticket ?? {};
  const explicit = eventTicket.location_city || eventTicket.ticket_location || eventTicket.location || ticket?.location_city;
  if (typeof explicit === "string" && explicit.trim()) {
    return explicit.trim();
  }
  const name = typeof eventTicket.name === "string" ? eventTicket.name.trim() : "";
  if (!name) return "-";
  const paren = name.match(/\(([^)]+)\)\s*$/);
  if (paren) return paren[1].trim();
  const parts = name.split(/\s+[-–—•/]\s+/).map((p: string) => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts[parts.length - 1];
  const words = name.split(/\s+/).filter(Boolean);
  return words.length > 1 ? words[words.length - 1] : name;
};

// Tanggal tour (penyelenggaraan di kota terkait) dari payload tiket.
// Sumbernya strict dari event_schedule_date, dinormalisasi ke "YYYY-MM-DD".
// Berbeda dengan tanggal pembelian transaksi.
const getTicketTourDate = (ticket: any): string | null => {
  const raw = ticket?.has_event_ticket?.event_schedule_date || ticket?.event_schedule_date;
  if (!raw) return null;
  const parsed = moment(raw);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : null;
};

// Flag bundling bisa berada di baris tiket transaksi atau di definisi tiketnya.
const getTicketBundling = (ticket: any): { isBundling: boolean; bundlingQty: number } => {
  const isBundling = Number(ticket?.is_bundling ?? ticket?.has_event_ticket?.is_bundling ?? 0) === 1;
  const bundlingQty = Number(ticket?.bundling_qty ?? ticket?.has_event_ticket?.bundling_qty ?? 0);
  return { isBundling, bundlingQty };
};

const Merch = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [isr, setIsr] = useState(false);
  const [allDataList, setAllDataList] = useState<TransactionListResponse[]>([]);
  const [dataListEticket, setDataListEticket] = useState<EticketListResponse[]>();
  const [eventList, setEventList] = useState<EventListResponse[]>([]);
  const [eventData, setEventData] = useState<EventData | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<number>();
  const [selectedTicket, setSelectedTicket] = useState<string>("all");
  const [availableTickets, setAvailableTickets] = useState<{ value: string; label: string }[]>([{ value: "all", label: t('report.allTickets') }]);
  const [selectedSession, setSelectedSession] = useState<string>("all");
  const [availableSessions, setAvailableSessions] = useState<{ value: string; label: string }[]>([{ value: "all", label: t('report.allSessions') }]);
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [availableLocations, setAvailableLocations] = useState<{ value: string; label: string }[]>([{ value: "all", label: t('report.allLocations') }]);
  const [selectedTourDate, setSelectedTourDate] = useState<string>("all");
  const [transactionStatus, setTransactionStatus] = useState<TransactionStatusResponse[]>([]);
  const [loading, setLoading] = useListState<string>();
  const [loadingEventData, setLoadingEventData] = useState(false);
  const [isLoadingRemaining, setIsLoadingRemaining] = useState(false);
  const [transactionSegment, setTransactionSegment] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const user = useLoggedUser();

  const [slug, setSlug] = useState<string>("");
  const [selectedTab, setSelectedTab] = useState<string>("transaksi");
  const [searchValue, setSearchValue] = useState<string>("");
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionListResponse | null>(null);

  // State untuk Edit Pemesan
  const [editPemesanModalOpen, setEditPemesanModalOpen] = useState(false);
  const [selectedIdentity, setSelectedIdentity] = useState<any>(null);
  const [editIdentityForm, setEditIdentityForm] = useState({
    full_name: "",
    email: "",
    no_telp: "",
    nik: "",
  });

  // State untuk Check-in Manual
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [selectedCheckin, setSelectedCheckin] = useState<any>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  // State untuk pagination SERVER SIDE
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationInfo, setPaginationInfo] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 20,
  });

  // State untuk pagination tabel pemesan (20 data per halaman)
  const [pemesanPage, setPemesanPage] = useState(1);
  const pemesanItemsPerPage = 20;

  // State untuk info dari API
  const [apiPaginationInfo, setApiPaginationInfo] = useState({
    totalRecords: 0,
    grandTotal: 0,
  });

  useEffect(() => {
    const sessions = new Set<string>();
    allDataList.forEach((t) => {
      t.tickets?.forEach((ticket: any) => {
        if (ticket.event_session?.session_name) {
          sessions.add(ticket.event_session.session_name);
        }
      });
    });
    const sessionArray = Array.from(sessions).map((s) => ({ value: s, label: s }));
    setAvailableSessions([{ value: "all", label: t('report.allSessions') }, ...sessionArray]);
  }, [allDataList]);

  useEffect(() => {
    const locations = new Set<string>();
    allDataList.forEach((t) => {
      t.tickets?.forEach((ticket: any) => {
        const loc = getTicketLocation(ticket);
        if (loc && loc !== "-") {
          locations.add(loc);
        }
      });
    });
    const locationArray = Array.from(locations).map((s) => ({ value: s, label: s }));
    setAvailableLocations([{ value: "all", label: t('report.allLocations') }, ...locationArray]);
  }, [allDataList]);

  useEffect(() => {
    setIsr(true);
  }, []);

  useDidUpdate(() => {
    getEvent();
  }, [isr]);

  useDidUpdate(() => {
    if (selectedEvent) {
      setCurrentPage(1);
      setPemesanPage(1);
      loadEventData();
    }
  }, [selectedEvent]);

  // Opsi tanggal tour: hanya tanggal yang ada pada daftar tiket event terpilih,
  // mengikuti lokasi terpilih bila ada (fallback: tanggal pada tiket transaksi).
  const availableTourDates = useMemo(() => {
    const currentEvent: any = eventList.find((e) => e.id === selectedEvent);
    const defs: any[] = currentEvent?.has_event_ticket || [];
    const fallbackEvent: any = allDataList[0]?.has_event || null;
    const tourVal = currentEvent?.is_tour !== undefined ? currentEvent?.is_tour : fallbackEvent?.is_tour;
    const isTourEvent = tourVal === true || Number(tourVal) === 1;

    const dateSet = new Set<string>();
    if (defs.length) {
      defs.forEach((def: any) => {
        if (isTourEvent && selectedLocation !== "all" && getTicketLocation({ has_event_ticket: def }) !== selectedLocation) return;
        const d = getTicketTourDate({ has_event_ticket: def });
        if (d) dateSet.add(d);
      });
    }
    if (!dateSet.size) {
      allDataList.forEach((trx) => {
        trx.tickets?.forEach((ticket: any) => {
          if (isTourEvent && selectedLocation !== "all" && getTicketLocation(ticket) !== selectedLocation) return;
          const d = getTicketTourDate(ticket);
          if (d) dateSet.add(d);
        });
      });
    }
    const sorted = Array.from(dateSet).sort();
    return [
      { value: "all", label: t('report.allTourDates') },
      ...sorted.map((d) => ({ value: d, label: moment(d).format("DD MMM YYYY") })),
    ];
  }, [eventList, selectedEvent, selectedLocation, allDataList, t]);

  // Peta tanggal tour (event_schedule_date) dari definisi tiket event terpilih,
  // dipakai sebagai fallback bila payload transaksi tidak menyertakan field tsb.
  const eventTicketTourDateMap = useMemo(() => {
    const map = new Map<string, string>();
    const currentEvent: any = eventList.find((e) => e.id === selectedEvent);
    const defs: any[] = currentEvent?.has_event_ticket || [];
    defs.forEach((def: any) => {
      const d = getTicketTourDate({ has_event_ticket: def });
      if (!d) return;
      if (def?.id !== undefined && def?.id !== null) {
        map.set(`id:${String(def.id)}`, d);
      }
      if (typeof def?.name === "string" && def.name.trim()) {
        map.set(`name:${def.name.trim().toLowerCase()}`, d);
      }
    });
    return map;
  }, [eventList, selectedEvent]);

  useDidUpdate(() => {
    if (selectedEvent && eventList.length > 0) {
      const currentEvent: any = eventList.find((e) => e.id === selectedEvent);
      if (currentEvent?.has_event_ticket?.length) {
        // Event tour: opsi jenis tiket mengikuti lokasi yang terpilih
        const fallbackEvent: any = allDataList[0]?.has_event || null;
        const tourVal = currentEvent?.is_tour !== undefined ? currentEvent?.is_tour : fallbackEvent?.is_tour;
        const isTourEvent = tourVal === true || Number(tourVal) === 1;
        const tourDateStr = selectedTourDate !== "all" ? selectedTourDate : null;
        const filteredTickets = isTourEvent
          ? currentEvent.has_event_ticket.filter((ticket: any) =>
              (selectedLocation === "all" || getTicketLocation({ has_event_ticket: ticket }) === selectedLocation) &&
              (!tourDateStr || getTicketTourDate({ has_event_ticket: ticket }) === tourDateStr))
          : currentEvent.has_event_ticket;
        const ticketNames = Array.from(new Set(filteredTickets.map((ticket: any) => ticket.name)));
        const ticketsArray = ticketNames.map((name) => ({
          value: name as string,
          label: name as string,
        }));
        setAvailableTickets([{ value: "all", label: t('report.allTickets') }, ...ticketsArray]);
        // Reset pilihan tiket bila tidak tersedia di daftar baru (mis. setelah pindah lokasi)
        setSelectedTicket((prev) => (prev === "all" || ticketNames.includes(prev as never) ? prev : "all"));
      } else {
        setAvailableTickets([{ value: "all", label: t('report.allTickets') }]);
      }
    }
  }, [selectedEvent, eventList, selectedLocation, selectedTourDate, allDataList]);

  const getEventData = async () => {
    setLoadingEventData(true);
    try {
      const response = await axios.get(`${config.wsUrl}event-view-list-by-slug/${slug}`, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });
      if (response && response.data) {
        setEventData(response.data);
      }
    } catch (error) {
      console.error("Error fetching event data:", error);
    } finally {
      setLoadingEventData(false);
    }
  };

  useEffect(() => {
    if (slug) {
      getEventData();
    }
  }, [slug]);

  // Fungsi untuk fetch semua event dengan pagination - menggunakan axios langsung
  const fetchAllEvents = async () => {
    setLoading.append("fetchEvents");
    let allEvents: EventListResponse[] = [];
    let currentPage = 1;
    let lastPage = 1;

    try {
      console.log("Starting to fetch all events...");
      console.log("Current user creator ID:", user?.has_creator?.id);

      // Fetch halaman pertama dengan axios
      const response = await axios.get(`${config.wsUrl}event?page=${currentPage}`, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });

      console.log("First page response status:", response.status);
      console.log("First page response data:", response.data);

      if (response.data?.data && Array.isArray(response.data.data)) {
        // Response dengan pagination wrapper
        const firstPageData = response.data.data;
        allEvents = [...firstPageData];

        // Dapatkan info pagination
        if (response.data.pagination) {
          lastPage = response.data.pagination.last_page || 1;
          console.log(`Total pages: ${lastPage}`);
          console.log(`Total events: ${response.data.pagination.total}`);

          // Fetch halaman berikutnya jika ada
          if (lastPage > 1) {
            for (let page = 2; page <= lastPage; page++) {
              console.log(`Fetching page ${page}...`);
              const nextResponse = await axios.get(`${config.wsUrl}event?page=${page}`, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });

              if (nextResponse.data?.data && Array.isArray(nextResponse.data.data)) {
                allEvents = [...allEvents, ...nextResponse.data.data];
                console.log(`Page ${page} added, total events: ${allEvents.length}`);
              }
            }
          }
        }
      } else if (Array.isArray(response.data)) {
        // Response langsung array
        allEvents = response.data;
        console.log("Response is direct array, length:", allEvents.length);
      }

      console.log("All events before filter:", allEvents.length);

      // Filter berdasarkan creator_id - handle string dan number
      if (allEvents.length > 0) {
        // Jika user memiliki creator ID, filter berdasarkan itu
        if (user?.has_creator?.id) {
          const creatorIdNumber = Number(user.has_creator.id);
          console.log("Filtering by creator_id:", creatorIdNumber);

          const filteredEvents = allEvents.filter((e) => {
            // creator_id bisa string atau number, konversi ke number untuk perbandingan
            const eventCreatorId = e.creator_id ? Number(e.creator_id) : null;
            return eventCreatorId === creatorIdNumber;
          });

          console.log("Filtered events:", filteredEvents.length);

          if (filteredEvents.length > 0) {
            setEventList(filteredEvents);
            setSelectedEvent(filteredEvents[0].id);
            const selectedEventSlug = filteredEvents[0].slug || "";
            setSlug(selectedEventSlug);
            console.log("Selected event:", filteredEvents[0].name);
          } else {
            console.log("No events match creator_id, setting empty state");
            setEventList([]);
            setSelectedEvent(undefined as any);
            setSlug("");
          }
        } else {
          // Jika user tidak punya creator ID, tampilkan semua event
          console.log("User has no creator ID, showing all events");
          setEventList(allEvents);
          if (allEvents.length > 0) {
            setSelectedEvent(allEvents[0].id);
            const selectedEventSlug = allEvents[0].slug || "";
            setSlug(selectedEventSlug);
          }
        }
      } else {
        console.log("No events found");
        setEventList([]);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      setEventList([]);
    } finally {
      setLoading.filter((e) => e != "fetchEvents");
    }
  };

  const getEvent = async () => {
    // Fetch transaction statuses dengan axios
    setLoading.append("fetchStatuses");
    try {
      console.log("Fetching transaction statuses...");
      const statusResponse = await axios.get(`${config.wsUrl}transaction-statuses`, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });
      console.log("Status response:", statusResponse.data);

      if (statusResponse.data?.length) {
        setTransactionStatus(statusResponse.data);
      } else if (statusResponse.data?.data?.length) {
        setTransactionStatus(statusResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching statuses:", error);
    } finally {
      setLoading.filter((e) => e != "fetchStatuses");
    }

    // Fetch all events
    await fetchAllEvents();
  };

  // Fungsi untuk mendapatkan metode pembayaran berdasarkan ID
  const getPaymentMethod = (paymentMethod: any): PaymentMethodInfo => {
    if (!paymentMethod) {
      return null;
    }

    // Mapping berdasarkan ID (Number() agar aman bila id berupa string)
    const paymentId = Number(paymentMethod.id);

    // Mapping ID ke metode pembayaran (4 = QRIS/Xendit, 6 = DANA, 7 = Faspay)
    if (paymentId === 4 || paymentId === 6 || paymentId === 7) {
      return {
        label: "QRIS",
        icon: faQrcode,
        color: "blue"
      };
    }

    if (paymentId === 5) {
      return {
        label: "Cash",
        icon: faMoneyBillWave,
        color: "green"
      };
    }

    // Untuk metode pembayaran lainnya berdasarkan payment_name
    const paymentName = paymentMethod.payment_name?.toLowerCase() || '';

    if (
      paymentName.includes('qris') ||
      paymentName.includes('xendit') ||
      paymentName.includes('dana') ||
      paymentName.includes('faspay') ||
      paymentName.includes('ovo') ||
      paymentName.includes('gopay') ||
      paymentName.includes('shopee') ||
      paymentName.includes('linkaja')
    ) {
      return {
        label: "QRIS",
        icon: faQrcode,
        color: "blue"
      };
    }

    if (paymentName.includes('cash') || paymentName.includes('tunai')) {
      return {
        label: "Cash",
        icon: faMoneyBillWave,
        color: "green"
      };
    }

    let displayLabel = paymentMethod.payment_name || paymentMethod.name || "Unknown";
    displayLabel = displayLabel
      .split(' ')
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    return {
      label: displayLabel,
      icon: null,
      color: "gray"
    };
  };

  const handleEditPemesan = (item: any) => {
    setSelectedIdentity(item.identity);
    setEditIdentityForm({
      full_name: item.nama,
      email: item.email,
      no_telp: item.telepon,
      nik: item.nik,
    });
    setEditPemesanModalOpen(true);
  };

  const handleSavePemesan = async () => {
    if (!selectedIdentity) return;

    setLoading.append("savePemesan");
    try {
      // Assuming PUT endpoint for identity update
      await axios.put(`${config.wsUrl}transaction-identity/${selectedIdentity.id}`, editIdentityForm, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });

      notifications.show({
        title: t('common.success'),
        message: t('report.editSuccess'),
        color: "green",
      });

      setEditPemesanModalOpen(false);
      loadEventData(); // Refresh data
    } catch (error: any) {
      console.error("Error saving pemesan:", error);
      notifications.show({
        title: t('common.failed'),
        message: error.response?.data?.message || t('report.editFailed'),
        color: "red",
      });
    } finally {
      setLoading.filter((e) => e != "savePemesan");
    }
  };

  const handleManualCheckin = async () => {
    if (!selectedCheckin) return;
    setCheckingIn(true);
    try {
      const response = await axios.post(`${config.wsUrl}event/scan-eticket`, {
        qr_code: selectedCheckin.qr_code
      }, {
        headers: {
          'Authorization': `Bearer ${Cookies.get('token')}`
        }
      });

      if (response.data?.success || response.data?.status === 200 || response.data?.status === true) {
        notifications.show({
          title: t('common.success'),
          message: t('checkinReport.manualCheckinSuccess'),
          color: "green"
        });
        setIsCheckinModalOpen(false);
        loadEventData(); // Refresh data
      } else {
        throw new Error(response.data?.message || t('checkinReport.manualCheckinFailed'));
      }
    } catch (error: any) {
      notifications.show({
        title: t('common.failed'),
        message: error.response?.data?.message || error.message || t('common.error'),
        color: "red"
      });
    } finally {
      setCheckingIn(false);
    }
  };

  const loadEventData = async () => {
    if (!selectedEvent) {
      return;
    }

    setLoading.append("loadData");
    setAllDataList([]);
    setApiPaginationInfo({ totalRecords: 0, grandTotal: 0 });

    try {
      // === LANGKAH 1: Fetch 20 data pertama dulu ===
      const firstParams = new URLSearchParams({
        event_id: selectedEvent.toString(),
        page: "1",
        per_page: "20"
      });

      const firstUrl = `${config.wsUrl}list-transaction-by-event?${firstParams.toString()}`;
      const firstResponse = await axios.get(firstUrl, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });

      let allTransactions: TransactionListResponse[] = [];
      let grandTotal = 0;

      if (firstResponse.data?.data && Array.isArray(firstResponse.data.data)) {
        allTransactions = [...firstResponse.data.data];
        grandTotal = firstResponse.data.grand_total || 0;

        const pagination = firstResponse.data.pagination;
        const totalRecords = pagination?.total || allTransactions.length;

        // Set 20 data pertama segera
        setAllDataList([...allTransactions]);
        setApiPaginationInfo({
          totalRecords: allTransactions.length,
          grandTotal: grandTotal,
        });

        // Hapus loading biar user bisa liat & interaksi sama tabel
        setLoading.filter((e) => e != "loadData");

        // === LANGKAH 2: Kalau total <= 20, selesai ===
        if (totalRecords <= 20) {
          return;
        }
      } else {
        setAllDataList([]);
        setLoading.filter((e) => e != "loadData");
        return;
      }

      // === LANGKAH 3: Fetch semua data sekaligus ===
      setIsLoadingRemaining(true);

      const allParams = new URLSearchParams({
        event_id: selectedEvent.toString(),
        page: "1",
        per_page: "999999"
      });

      const allUrl = `${config.wsUrl}list-transaction-by-event?${allParams.toString()}`;
      const allResponse = await axios.get(allUrl, { headers: { Authorization: `Bearer ${Cookies.get('token')}` } });

      if (allResponse.data?.data && Array.isArray(allResponse.data.data)) {
        allTransactions = [...allResponse.data.data];
        grandTotal = allResponse.data.grand_total || grandTotal;

        setAllDataList(allTransactions);
        setApiPaginationInfo({
          totalRecords: allTransactions.length,
          grandTotal: grandTotal,
        });
      }
    } catch (error: any) {
      // Kalau error di fetch kedua, jangan clear data yang sudah keburu tampil
      console.error("API Error:", error);
    } finally {
      setIsLoadingRemaining(false);
      setLoading.filter((e) => e != "loadData");
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useDidUpdate(() => {
    setCurrentPage(1);
    setPemesanPage(1);
  }, [selectedTicket, selectedSession, selectedLocation, selectedTourDate, selectedStatus, transactionSegment, searchValue, selectedDate]);

  const [sortBy, setSortBy] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (col: string) => {
    if (sortBy === col) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
  };

  // Flags event untuk menentukan kolom/filter dinamis (dipakai juga oleh filteredDataList)
  const selectedEventFlags = useMemo(() => {
    const evt: any = eventList.find((e) => e.id === selectedEvent) || null;
    const fallback: any = allDataList[0]?.has_event || null;
    const get = (key: string) => {
      const val = evt?.[key] !== undefined ? evt?.[key] : fallback?.[key];
      return val === true || Number(val) === 1;
    };
    return {
      is_session: get("is_session"),
      is_domisili: get("is_domisili"),
      is_age: get("is_age"),
      is_church: get("is_church"),
      is_ministryrole: get("is_ministryrole"),
      is_tour: get("is_tour"),
    };
  }, [eventList, selectedEvent, allDataList]);

  // Proses filter secara lokal (karena ambil sekaligus)
  const filteredDataList = useMemo(() => {
    let result = [...allDataList];

    // Filter by segment (Type Transaction)
    if (transactionSegment !== "all") {
      result = result.filter(e => e.type_transaction === transactionSegment);
    }

    // Filter by Ticket Type
    if (selectedTicket !== "all") {
      result = result.filter(e => e.tickets?.some((t: any) => t.has_event_ticket?.name === selectedTicket));
    }

    // Filter by Session
    if (selectedSession !== "all") {
      result = result.filter(e => e.tickets?.some((t: any) => t.event_session?.session_name === selectedSession));
    }

    // Filter by Lokasi (khusus event tour, dari nama/field tiket)
    if (selectedEventFlags.is_tour && selectedLocation !== "all") {
      result = result.filter(e => e.tickets?.some((t: any) => getTicketLocation(t) === selectedLocation));
    }

    // Filter by Tanggal Tour (khusus event tour, tanggal penyelenggaraan dari tiket)
    if (selectedEventFlags.is_tour && selectedTourDate !== "all") {
      result = result.filter(e => e.tickets?.some((t: any) => {
        const tourDate = getTicketTourDate(t)
          || eventTicketTourDateMap.get(`id:${String(t.event_ticket_id)}`)
          || (t.has_event_ticket?.name ? eventTicketTourDateMap.get(`name:${String(t.has_event_ticket.name).trim().toLowerCase()}`) : undefined);
        return tourDate === selectedTourDate;
      }));
    }

    // Filter by Status
    if (selectedStatus !== "all") {
      result = result.filter(e => String(e.transaction_status_id) === selectedStatus);
    }

    // Filter by Tanggal Pembelian
    if (selectedDate) {
      const targetDate = moment(selectedDate).format("YYYY-MM-DD");
      result = result.filter(e => {
        const trxDateRaw = e.payment_date || e.created_at;
        if (!trxDateRaw) return false;
        return moment(trxDateRaw).format("YYYY-MM-DD") === targetDate;
      });
    }

    // Search by Keyword
    if (searchValue) {
      const q = searchValue.toLowerCase();
      result = result.filter(e => {
        const inv = e.invoice_no?.toLowerCase() || "";
        const iden = e.identities?.find((id) => id.is_pemesan == 1) || e.identities?.[0];
        const email = iden?.email?.toLowerCase() || "";
        const name = iden?.full_name?.toLowerCase() || "";
        return inv.includes(q) || email.includes(q) || name.includes(q);
      });
    }

    return result;
  }, [allDataList, transactionSegment, selectedTicket, selectedSession, selectedLocation, selectedTourDate, selectedStatus, searchValue, selectedDate, selectedEventFlags, eventTicketTourDateMap]);

  const itemsPerPageLocal = 20;
  const currentTotal = filteredDataList.length;
  const lastPageLocal = Math.ceil(currentTotal / itemsPerPageLocal) || 1;

  // Peta bundling dari definisi tiket event terpilih.
  // Payload transaksi tidak selalu menyertakan is_bundling/bundling_qty,
  // jadi deteksi bundling diambil dari definisi tiketnya (kunci id + fallback nama).
  const eventTicketBundlingMap = useMemo(() => {
    const map = new Map<string, { isBundling: boolean; bundlingQty: number }>();
    const currentEvent: any = eventList.find((e) => e.id === selectedEvent);
    const defs: any[] = currentEvent?.has_event_ticket || [];
    defs.forEach((def: any) => {
      if (def?.id !== undefined && def?.id !== null) {
        map.set(`id:${String(def.id)}`, getTicketBundling(def));
      }
      if (typeof def?.name === "string" && def.name.trim()) {
        map.set(`name:${def.name.trim().toLowerCase()}`, getTicketBundling(def));
      }
    });
    return map;
  }, [eventList, selectedEvent]);

  // Proses data untuk tabel transaksi (di sliced)
  const processedTransactionData = useMemo(() => {
    if (!filteredDataList.length) return [];

    const startIndex = (currentPage - 1) * itemsPerPageLocal;
    const paginatedArray = filteredDataList.slice(startIndex, startIndex + itemsPerPageLocal);

    let result = paginatedArray.map((transaction, index) => {
      const globalIndex = startIndex + index + 1;

      let pemesanIdentity = null;
      if (transaction.identities?.length) {
        pemesanIdentity = transaction.identities.find((id) => id.is_pemesan == 1) || transaction.identities[0];
      }

      let ticketName = "-";
      let ticketDomisili = "-";
      let ticketSesi = "-";

      if (transaction.tickets?.length) {
        ticketName = transaction.tickets
          .map((ticket) => ticket.has_event_ticket?.name || "-")
          .join(", ");
        ticketSesi = transaction.tickets
          .map((ticket) => ticket.event_session?.session_name || "-")
          .filter((v, i, a) => a.indexOf(v) === i && v !== "-")
          .join(", ") || "-";
      }

      if (transaction.identities?.length) {
        const domisilis = transaction.identities
          .map((identity: any) => identity.domisili)
          .filter(Boolean);
        ticketDomisili = domisilis.length > 0 ? domisilis.filter((v: any, i: number, a: any[]) => a.indexOf(v) === i).join(", ") : "-";
      }

      const paymentMethodInfo = getPaymentMethod(transaction.payment_method);
      const trxDateRaw = transaction.payment_date || transaction.created_at;
      const tglBeliFormatted = trxDateRaw ? moment(trxDateRaw).format("DD MMM YYYY") : "-";
      const jamBeliFormatted = trxDateRaw ? moment(trxDateRaw).format("HH:mm") : "";

      return {
        no: globalIndex,
        tanggal_raw: trxDateRaw ? new Date(trxDateRaw).getTime() : 0,
        tanggal_display: (
          <Box style={{ whiteSpace: 'nowrap' }}>
            <Text size="sm" fw={600} c="gray.8">{tglBeliFormatted}</Text>
            {jamBeliFormatted && <Text size="xs" c="dimmed">{jamBeliFormatted} WIB</Text>}
          </Box>
        ),
        nama: pemesanIdentity?.full_name || "-",
        email: pemesanIdentity?.email || "-",
        telepon: pemesanIdentity?.no_telp || "-",
        invoice: transaction.invoice_no || "-",
        tiket: ticketName,
        qty: transaction.tickets?.length ? (
          <Stack gap={4} align="center">
            {transaction.tickets.map((ticket: any, ticketIndex: number) => {
              const fromTicket = getTicketBundling(ticket);
              const fromDefinition =
                eventTicketBundlingMap.get(`id:${String(ticket.event_ticket_id)}`) ||
                (ticket.has_event_ticket?.name
                  ? eventTicketBundlingMap.get(`name:${String(ticket.has_event_ticket.name).trim().toLowerCase()}`)
                  : undefined);
              const { isBundling, bundlingQty } = fromTicket.isBundling ? fromTicket : (fromDefinition ?? fromTicket);
              return (
                <Flex key={ticketIndex} align="center" justify="center">
                  {isBundling ? (
                    <Tooltip label={t('report.bundlingTooltip', { qty: bundlingQty })} withArrow position="top">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: 28,
                          padding: '2px 8px',
                          borderRadius: 9999,
                          backgroundColor: '#fab005',
                          color: '#212529',
                          fontSize: 12,
                          fontWeight: 700,
                          lineHeight: 1.4,
                        }}
                      >
                        {ticket.qty_ticket || 0}
                      </span>
                    </Tooltip>
                  ) : (
                    <Text size="sm">{ticket.qty_ticket || 0}</Text>
                  )}
                </Flex>
              );
            })}
          </Stack>
        ) : "-",
        sesi: ticketSesi,
        harga: `Rp ${Math.max((Number(transaction.total_price) || 0) - (Number((transaction as any).total_voucher) || 0), 0).toLocaleString("id-ID")}`,
        domisili: ticketDomisili,
        payment: paymentMethodInfo ? (
          <Box style={{ display: 'flex', justifyContent: 'center' }}>
            <Badge
              color={paymentMethodInfo.color}
              variant="filled"
              leftSection={paymentMethodInfo.icon && <FontAwesomeIcon icon={paymentMethodInfo.icon} size="xs" />}
              style={{ minWidth: 100 }}
            >
              {paymentMethodInfo.label}
            </Badge>
          </Box>
        ) : (
          <Box style={{ display: 'flex', justifyContent: 'center' }}>
            <Badge color="gray" variant="filled" style={{ minWidth: 100 }}>
              {transaction.payment_method?.payment_name || "-"}
            </Badge>
          </Box>
        ),
        status: (
          <Box style={{ display: 'flex', justifyContent: 'center' }}>
            <Badge
              color={transactionStatus?.find((z) => z.id == transaction.transaction_status_id)?.name?.toLowerCase().includes("refund") ? "orange" : transactionStatus?.find((z) => z.id == transaction.transaction_status_id)?.bgcolor || "gray"}
              variant="filled"
              style={{ minWidth: 100 }}
            >
              {transactionStatus?.find((z) => z.id == transaction.transaction_status_id)?.name || "Unknown"}
            </Badge>
          </Box>
        ),
        action: (
          <Box style={{ display: 'flex', justifyContent: 'center' }}>
            <ActionIcon
              color="blue"
              variant="subtle"
              onClick={() => {
                setSelectedTransaction(transaction);
                setViewModalOpen(true);
              }}
            >
              <FontAwesomeIcon icon={faEye} size="sm" />
            </ActionIcon>
          </Box>
        ),
      };
    });

    if (sortBy) {
      result.sort((a: any, b: any) => {
        let valA = a[sortBy] ?? "";
        let valB = b[sortBy] ?? "";

        // Handle string comparison
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        // Handle React node comparison (for styling elements)
        if (React.isValidElement(valA)) return 0; // Skip complex react elements parsing, or compare their text equivalent

        // Handle "harga" specifically
        if (sortBy === "harga") {
          const numA = Number(String(a[sortBy]).replace(/[^0-9,-]+/g, ""));
          const numB = Number(String(b[sortBy]).replace(/[^0-9,-]+/g, ""));
          valA = isNaN(numA) ? 0 : numA;
          valB = isNaN(numB) ? 0 : numB;
        }

        // Handle "tanggal" specifically
        if (sortBy === "tanggal") {
          valA = a.tanggal_raw || 0;
          valB = b.tanggal_raw || 0;
        }

        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [filteredDataList, transactionStatus, sortBy, sortDir, currentPage, eventTicketBundlingMap]);

  // Proses data untuk tabel pemesan
  const processedPemesanData = useMemo(() => {
    if (!Array.isArray(allDataList)) return [];

    let result = filteredDataList
      .flatMap((e) => {
        // Collect all seat numbers from tickets in this transaction
        const seats = (e.tickets || [])
          .map((t: any) => {
            if (t.seatnumber_ticket) {
              try {
                // Check if it's a JSON string
                if (typeof t.seatnumber_ticket === 'string' && (t.seatnumber_ticket.startsWith('[') || t.seatnumber_ticket.startsWith('{'))) {
                  const parsed = JSON.parse(t.seatnumber_ticket);
                  return Array.isArray(parsed) ? parsed.join(", ") : parsed;
                }
                return t.seatnumber_ticket;
              } catch {
                return t.seatnumber_ticket;
              }
            }
            return null;
          })
          .filter(Boolean)
          .join(", ");

        // Collect all session names from tickets in this transaction
        const sessions = (e.tickets || [])
          .map((t: any) => t.event_session?.session_name || null)
          .filter((v: any, i: number, a: any[]) => v && a.indexOf(v) === i)
          .join(", ") || "-";

        // Get all identities
        const identities = e.identities || [];

        return identities.map(identity => ({
          ...identity,
          seat_number: seats || "-",
          sesi: sessions,
          transaction: e // Keep reference to transaction for editing if needed
        }));
      })
      .map((e, index) => ({
        id: e.id, // Database ID
        no: index + 1,
        nik: e.nik || "-",
        nama: e.full_name || "-",
        email: e.email || "-",
        telepon: e.no_telp || "-",
        seat_number: e.seat_number,
        sesi: e.sesi,
        ukuran: e.size || "-",
        alamat: e.address || "-",
        domisili: e.domisili || "-",
        usia: e.age ?? e.usia ?? "-",
        gereja: e.church ?? e.gereja ?? "-",
        pelayanan: e.ministry ?? e.pelayanan ?? "-",
        tanggal: moment(e.created_at).format("HH:mm:ss DD MMM YYYY"),
        identity: e, // Full identity object
      }));

    if (sortBy) {
      result.sort((a: any, b: any) => {
        let valA = a[sortBy] ?? "";
        let valB = b[sortBy] ?? "";
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [filteredDataList, sortBy, sortDir]);

  // Data pemesan untuk halaman aktif (20 per halaman)
  const paginatedPemesanData = useMemo(() => {
    const totalPemesan = processedPemesanData.length;
    const lastPemesanPage = Math.ceil(totalPemesan / pemesanItemsPerPage) || 1;
    const safePage = Math.min(pemesanPage, lastPemesanPage);

    const startIndex = (safePage - 1) * pemesanItemsPerPage;
    return processedPemesanData.slice(startIndex, startIndex + pemesanItemsPerPage);
  }, [processedPemesanData, pemesanPage, pemesanItemsPerPage]);

  const pemesanTotalItems = processedPemesanData.length;
  const pemesanTotalPages = Math.ceil(pemesanTotalItems / pemesanItemsPerPage) || 1;

  // Proses data untuk tabel checkin - Sekarang mendetail per e-ticket/peserta
  const processedCheckinData = useMemo(() => {
    if (!Array.isArray(filteredDataList)) return [];

    let list: any[] = [];
    let absoluteRowNum = 1;

    filteredDataList.forEach((trans) => {
      if (trans.etickets && trans.etickets.length > 0) {
        // Gunakan payload etickets jika ada
        trans.etickets.forEach((eticket, index) => {
          // Cari identitas yang sesuai dengan tiket ini (biasanya urut)
          const identity = trans.identities?.[index];
          list.push({
            no: absoluteRowNum++,
            nama: identity?.full_name || (trans.has_user as any)?.name || "-",
            telepon: identity?.no_telp || (trans.has_user as any)?.phone || "-",
            email: identity?.email || (trans.has_user as any)?.email || "-",
            status_checkin: eticket.is_checkin === 1,
            invoice: trans.invoice_no,
            qr_code: eticket.eticket_number,
            waktu: eticket.checkin_date ? moment(eticket.checkin_date).format("HH:mm:ss DD MMM YYYY") : "-"
          });
        });
      } else {
        // Fallback ke logic tickets
        trans.tickets?.forEach((ticket) => {
          const qty = parseInt(String(ticket.qty_ticket)) || 1;
          for (let i = 0; i < qty; i++) {
            const identity = trans.identities?.[i];
            list.push({
              no: absoluteRowNum++,
              nama: identity?.full_name || (trans.has_user as any)?.name || "-",
              telepon: identity?.no_telp || (trans.has_user as any)?.phone || "-",
              email: identity?.email || (trans.has_user as any)?.email || "-",
              status_checkin: ticket.ticket_checkin_status === 1,
              invoice: trans.invoice_no,
              qr_code: ticket.etiket_number,
              waktu: "-" // Biasanya tidak ada di level ticket payload ini
            });
          }
        });
      }
    });

    if (sortBy) {
      list.sort((a: any, b: any) => {
        let valA = a[sortBy] ?? "";
        let valB = b[sortBy] ?? "";
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return list.map((item, index) => ({ ...item, no: index + 1 }));
  }, [filteredDataList, sortBy, sortDir]);

  // Statistik mengikuti filter: semua kartu dihitung dari filteredDataList
  const salesStatistics = useMemo(() => {
    const paidTransactions = filteredDataList.filter((t: any) =>
      Number(t.transaction_status_id) === 2
    );

    const totalTicketsPaid = paidTransactions.reduce((sum, transaction) => {
      if (transaction.tickets) {
        return sum + transaction.tickets.reduce((ticketSum: any, ticket: any) => ticketSum + (Number(ticket.qty_ticket) || 0), 0);
      }
      return sum;
    }, 0);

    const totalCheckin = filteredDataList.reduce((sum, transaction) => {
      const etickets = Array.isArray((transaction as any).etickets) ? (transaction as any).etickets : [];
      if (etickets.length > 0) {
        return sum + etickets.filter((e: any) => Boolean(e.is_checkin)).length;
      }
      // Fallback bila payload tidak membawa etickets: pakai status checkin per tiket
      if (transaction.tickets) {
        return sum + transaction.tickets.reduce((ticketSum: any, ticket: any) =>
          ticketSum + (Number(ticket.ticket_checkin_status) === 1 ? (Number(ticket.qty_ticket) || 1) : 0), 0);
      }
      return sum;
    }, 0);

    return {
      pendingTransactions: filteredDataList.length - paidTransactions.length,
      totalTicketsPaid,
      totalTransactions: paidTransactions.length,
      totalTransactionsAll: filteredDataList.length,
      totalCheckin,
    };
  }, [filteredDataList]);

  // Total qty keseluruhan dari semua data hasil filter (semua halaman)
  const totalQtyFiltered = useMemo(() =>
    filteredDataList.reduce((sum, transaction) => {
      if (transaction.tickets) {
        return sum + transaction.tickets.reduce((ticketSum: any, ticket: any) => ticketSum + (Number(ticket.qty_ticket) || 0), 0);
      }
      return sum;
    }, 0), [filteredDataList]);

  const exportToExcel = (exportStatus?: string) => {
    try {
      const timestamp = new Date().toISOString().split("T")[0];
      const eventName = eventList?.find((e) => e.id === selectedEvent)?.name || "event";
      let downloadFileName = `report-${eventName}-${timestamp}.xlsx`;
      let data: Record<string, any>[] = [];

      if (selectedTab === "transaksi") {
        let exportData = filteredDataList;

        if (exportStatus !== undefined) {
          let result = [...allDataList];
          if (transactionSegment !== "all") {
            result = result.filter(e => e.type_transaction === transactionSegment);
          }
          if (selectedTicket !== "all") {
            result = result.filter(e => e.tickets?.some((t: any) => t.has_event_ticket?.name === selectedTicket));
          }
          if (selectedSession !== "all") {
            result = result.filter(e => e.tickets?.some((t: any) => t.event_session?.session_name === selectedSession));
          }
          if (selectedEventFlags.is_tour && selectedLocation !== "all") {
            result = result.filter(e => e.tickets?.some((t: any) => getTicketLocation(t) === selectedLocation));
          }
          if (selectedEventFlags.is_tour && selectedTourDate !== "all") {
            result = result.filter(e => e.tickets?.some((t: any) => {
              const tourDate = getTicketTourDate(t)
                || eventTicketTourDateMap.get(`id:${String(t.event_ticket_id)}`)
                || (t.has_event_ticket?.name ? eventTicketTourDateMap.get(`name:${String(t.has_event_ticket.name).trim().toLowerCase()}`) : undefined);
              return tourDate === selectedTourDate;
            }));
          }
          if (selectedDate) {
            const targetDate = moment(selectedDate).format("YYYY-MM-DD");
            result = result.filter(e => {
              const trxDateRaw = e.payment_date || e.created_at;
              if (!trxDateRaw) return false;
              return moment(trxDateRaw).format("YYYY-MM-DD") === targetDate;
            });
          }
          if (exportStatus !== "all") {
            result = result.filter(e => String(e.transaction_status_id) === exportStatus);
          }
          if (searchValue) {
            const q = searchValue.toLowerCase();
            result = result.filter(e => {
              const inv = e.invoice_no?.toLowerCase() || "";
              const iden = e.identities?.find((id) => id.is_pemesan == 1) || e.identities?.[0];
              const email = iden?.email?.toLowerCase() || "";
              const name = iden?.full_name?.toLowerCase() || "";
              return inv.includes(q) || email.includes(q) || name.includes(q);
            });
          }
          exportData = result;
        }

        if (!exportData || exportData.length === 0) {
          alert(t('report.noExportData'));
          return;
        }

        data = exportData.map((item, index) => {
          let pemesanIdentity = null;
          if (item.identities && item.identities.length > 0) {
            pemesanIdentity = item.identities.find((id) => id.is_pemesan == 1) || item.identities[0];
          }
          let ticketName = "-";
          let ticketSesi = "-";
          let ticketSeats = "-";
          let ticketDomisili = "-";
          let ticketQty = "-";
          if (item.tickets && item.tickets.length > 0) {
            ticketName = item.tickets.map((ticket) => ticket.has_event_ticket?.name || "-").join(", ");
            ticketSesi = item.tickets.map((ticket) => ticket.event_session?.session_name || "-").filter((v, i, a) => a.indexOf(v) === i && v !== "-").join(", ") || "-";
            ticketQty = item.tickets.map((ticket) => ticket.qty_ticket || 0).join(", ");
            ticketSeats = item.tickets
              .map((ticket: any) => {
                if (ticket.seatnumber_ticket) {
                  try {
                    if (typeof ticket.seatnumber_ticket === 'string' && (ticket.seatnumber_ticket.startsWith('[') || ticket.seatnumber_ticket.startsWith('{'))) {
                      const parsed = JSON.parse(ticket.seatnumber_ticket);
                      return Array.isArray(parsed) ? parsed.join(", ") : parsed;
                    }
                    return ticket.seatnumber_ticket;
                  } catch {
                    return ticket.seatnumber_ticket;
                  }
                }
                return null;
              })
              .filter(Boolean)
              .join(", ") || "-";
          }
          if (item.identities && item.identities.length > 0) {
            const domisilis = item.identities.map((identity: any) => identity.domisili).filter(Boolean);
            ticketDomisili = domisilis.length > 0 ? domisilis.filter((v: any, i: number, a: any[]) => a.indexOf(v) === i).join(", ") : "-";
          }
          const statusText = transactionStatus?.find((z) => z.id == item.transaction_status_id)?.name || "Unknown";
          const paymentMethodInfo = getPaymentMethod(item.payment_method);
          const paymentMethodText = paymentMethodInfo ? paymentMethodInfo.label : (item.payment_method?.payment_name || "-");
          const trxDateRaw = item.payment_date || item.created_at;
          const waktuBeliText = trxDateRaw ? moment(trxDateRaw).format("YYYY-MM-DD HH:mm:ss") : "-";

          const row: Record<string, any> = {
            [t('report.colNo')]: index + 1,
            "Waktu Pembelian": waktuBeliText,
            [t('report.xlsxName')]: pemesanIdentity?.full_name || "-",
            [t('common.email')]: pemesanIdentity?.email || "-",
            [t('report.xlsxPhone')]: pemesanIdentity?.no_telp || "-",
            [t('report.xlsxInvoiceNo')]: item.invoice_no || "-",
            [t('report.xlsxTicketName')]: ticketName,
            [t('report.colQty')]: ticketQty,
          };
          if (selectedEventFlags.is_session) row[t('report.xlsxSession')] = ticketSesi;
          row[t('report.xlsxSeatNumber')] = ticketSeats;
          row[t('report.xlsxTicketPrice')] = Math.max((Number(item.total_price) || 0) - (Number((item as any).total_voucher) || 0), 0);
          if (selectedEventFlags.is_domisili) row[t('report.xlsxDomicile')] = ticketDomisili;
          row[t('report.xlsxPayMethod')] = paymentMethodText;
          row[t('common.status')] = statusText;
          return row;
        });
        downloadFileName = `report-penjualan-${eventName}-${timestamp}.xlsx`;
      } else if (selectedTab === "pemesan") {
        if (!processedPemesanData || processedPemesanData.length === 0) {
          alert(t('report.noExportData'));
          return;
        }
        data = processedPemesanData.map((item, index) => {
          const row: Record<string, any> = {
            [t('report.colNo')]: index + 1,
            [t('report.xlsxIdentityNik')]: item.nik,
            [t('report.xlsxAttendeeName')]: item.nama,
            [t('common.email')]: item.email,
            [t('report.xlsxPhone')]: item.telepon,
            [t('report.xlsxSeatNumber')]: item.seat_number,
            [t('report.xlsxSize')]: item.ukuran,
            [t('report.xlsxAddress')]: item.alamat,
          };
          if (selectedEventFlags.is_session) row[t('report.xlsxSession')] = item.sesi;
          if (selectedEventFlags.is_domisili) row[t('report.xlsxDomicile')] = item.domisili;
          if (selectedEventFlags.is_age) row[t('report.xlsxAge')] = item.usia;
          if (selectedEventFlags.is_church) row[t('report.xlsxChurch')] = item.gereja;
          if (selectedEventFlags.is_ministryrole) row[t('report.xlsxMinistryRole')] = item.pelayanan;
          row[t('report.xlsxDateCreated')] = item.tanggal;
          return row;
        });
        downloadFileName = `report-pemesan-${eventName}-${timestamp}.xlsx`;
      } else if (selectedTab === "checkin") {
        if (!processedCheckinData || processedCheckinData.length === 0) {
          alert(t('report.noExportData'));
          return;
        }
        data = processedCheckinData.map((item, index) => {
          return {
            [t('report.colNo')]: index + 1,
            [t('report.xlsxName')]: item.nama || "-",
            [t('report.xlsxPhoneShort')]: item.telepon || "-",
            [t('common.email')]: item.email || "-",
            [t('report.xlsxCheckinStatus')]: item.status_checkin ? t('report.xlsxCheckedIn') : t('report.xlsxNotCheckedIn'),
            [t('report.xlsxInvoiceNo')]: item.invoice || "-",
            "QR Code/Eticket": item.qr_code || "-",
            [t('report.xlsxCheckinTime')]: item.waktu || "-",
          };
        });
        downloadFileName = `report-checkin-${eventName}-${timestamp}.xlsx`;
      } else {
        alert(t('report.unsupportedTab'));
        return;
      }

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, selectedTab === "transaksi" ? t('report.salesData') : selectedTab === "pemesan" ? t('report.attendeeData') : "Checkin");
      XLSX.writeFile(wb, downloadFileName);
    } catch (error) {
      console.error("Export error:", error);
      alert(t('report.exportError'));
    }
  };

  if (!isr) return <></>;

  // Ringkasan pembayaran untuk modal detail transaksi
  const modalTicketSubtotal =
    selectedTransaction?.tickets?.reduce(
      (sum, t) => sum + (Number(t.subtotal_price) || (t.price || 0) * (t.qty_ticket || 1)),
      0
    ) || 0;
  const modalMerchSubtotal =
    selectedTransaction?.transaction_merches?.reduce(
      (sum, m) => sum + (parseFloat(m.subtotal) || parseFloat(m.price || "0") * (m.qty || 0)),
      0
    ) || 0;
  const modalAdminFee = selectedTransaction?.admin_fee ? Number(selectedTransaction.admin_fee) || 0 : 0;
  const modalPpn = selectedTransaction?.ppn ? Number(selectedTransaction.ppn) || 0 : 0;

  return (
    <div className={`p-[30px_20px] text-black flex flex-col gap-[25px]`}>
<Flex gap={20} justify="space-between" align="center" wrap="wrap">
<Flex align="center" gap={15}>
<button
  type="button"
  onClick={() => router.push('/dashboard/my-event')}
  className="w-10 h-10 rounded-full bg-white border border-primary-light-200 text-primary-base hover:bg-primary-light-100 transition-all shadow-sm"
>
  <FontAwesomeIcon icon={faArrowLeft} />
</button>
<Stack gap={0}>
            <Title order={1} size="h4" className="!text-lg md:!text-2xl">
              {t('report.title')}
            </Title>
            <Text size="sm" c="gray" className="!text-xs md:!text-sm">
              {t('report.subtitle')}
            </Text>
</Stack>
</Flex>

        {/* Stats cards - same row as title, right side */}
        <Flex gap="sm" wrap="wrap" align="center" className="min-w-0">
          <div className="bg-white border border-[#e9ecef] rounded-xl p-2 px-3 shadow-sm flex-1 min-w-[120px]">
            <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{t('report.pendingTrx')}</h3>
            <p className="text-sm font-semibold text-gray-800">{salesStatistics.pendingTransactions} {t('report.trxUnit')}</p>
          </div>
          <div className="bg-white border border-[#e9ecef] rounded-xl p-2 px-3 shadow-sm flex-1 min-w-[120px]">
            <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{t('report.totalPaidTickets')}</h3>
            <p className="text-sm font-semibold text-gray-800">{salesStatistics.totalTicketsPaid} {t('report.ticketUnit')}</p>
          </div>
          <div className="bg-white border border-[#e9ecef] rounded-xl p-2 px-3 shadow-sm flex-1 min-w-[120px]">
            <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{t('report.totalCheckin')}</h3>
            <p className="text-sm font-semibold text-gray-800">{salesStatistics.totalCheckin} {t('report.checkinUnit')}</p>
          </div>
          <div className="bg-white border border-[#e9ecef] rounded-xl p-2 px-3 shadow-sm flex-1 min-w-[120px]">
            <h3 className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{t('report.totalPaidTrx')}</h3>
            <p className="text-sm font-semibold text-gray-800">{salesStatistics.totalTransactions} {t('report.trxUnit')}</p>
          </div>
        </Flex>
      </Flex>



      {/* Tabs Container */}
      <Card className={`!overflow-auto`} p={20} withBorder>

        {/* Tabs Navigation */}
        <div className="mb-6">
          <div className="flex border-b border-light-grey gap-2">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${selectedTab === "transaksi" ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"
                }`}
              onClick={() => setSelectedTab("transaksi")}
            >
              {t('report.salesData')}
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 ${selectedTab === "pemesan" ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"
                }`}
              onClick={() => setSelectedTab("pemesan")}
            >
              {t('report.attendeeData')}
            </button>

          </div>
        </div>

        {/* Global Filter Bar - single scrollable row on mobile */}
        <div className="overflow-x-auto">
          <Flex justify="space-between" align="flex-end" mb="md" wrap="nowrap" gap="sm" style={{ minWidth: 'max-content' }}>
          {/* Online/Offline Filter - Left side */}
          <SegmentedControl
            value={transactionSegment}
            onChange={(e) => setTransactionSegment(e)}
            data={[
              { label: t('common.all'), value: "all" },
              { label: t('event.online'), value: "online" },
              { label: t('event.offline'), value: "offline" },
            ]}
            radius="xl"
            color="#0b387c"
            size="sm"
          />

          {/* Export Excel + Filters - Right side */}
          <Flex gap={8} align="flex-end" wrap="nowrap" style={{ flexShrink: 0 }}>
            {selectedTab === "transaksi" ? (
              <Menu shadow="md" width={200} position="bottom-end">
                <Menu.Target>
                  <Button
                    color="green"
                    variant="filled"
                    leftSection={<FontAwesomeIcon icon={faFileExcel} />}
                    disabled={!allDataList || allDataList.length === 0}
                    size="sm"
                  >
                    {t('event.exportExcel')}
                  </Button>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Label>{t('report.selectTrxStatus')}</Menu.Label>
                  <Menu.Item onClick={() => exportToExcel("all")}>
                    {t('report.allStatus')}
                  </Menu.Item>
                  {transactionStatus?.map((status) => (
                    <Menu.Item key={status.id} onClick={() => exportToExcel(String(status.id))}>
                      {status.name}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            ) : (
              <Button
                onClick={() => exportToExcel()}
                color="green"
                variant="filled"
                leftSection={<FontAwesomeIcon icon={faFileExcel} />}
                disabled={!allDataList || allDataList.length === 0}
                size="sm"
              >
                {t('event.exportExcel')}
              </Button>
            )}

            {/* Pilih Event Filter */}
            <Select
              label={t('event.selectEvent')}
              value={selectedEvent ? String(selectedEvent) : null}
              data={eventList.map((e) => ({ value: String(e.id), label: e.name }))}
              onChange={(e) => {
                if (e) {
                  const selectedId = parseInt(e);
                  setSelectedEvent(selectedId);
                  setSelectedTicket("all");
                  setSelectedSession("all");
                  setSelectedLocation("all");
                  setSelectedTourDate("all");
                  setSelectedStatus("all");
                  setTransactionSegment("all");
                  setSearchValue("");
                  setCurrentPage(1);
                  const selectedEventData = eventList.find(event => event.id === selectedId);
                  if (selectedEventData?.slug) setSlug(selectedEventData.slug);
                }
              }}
              placeholder={loading.includes("fetchEvents") ? t('event.loadingEvents') : t('event.selectEvent')}
              styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
              w={190}
              className="shrink-0"
              disabled={loading.includes("fetchEvents")}
              nothingFoundMessage={t('report.noEvents')}
              searchable
              clearable
              size="sm"
            />

            {/* Filter Lokasi - Hanya tampil jika event tour (is_tour) dan ada lebih dari satu lokasi; diletakkan sebelum Jenis Tiket karena opsi tiket mengikuti lokasi */}
            {selectedEventFlags.is_tour && availableLocations.length > 1 && (
              <Select
                label={t('report.filterLocation')}
                value={selectedLocation}
                data={availableLocations}
                onChange={(value) => { if (value) { setSelectedLocation(value); setSelectedTourDate("all"); setSelectedTicket("all"); } }}
                placeholder={t('report.allLocations')}
                styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
                w={155}
                className="shrink-0"
                size="sm"
              />
            )}

            {/* Filter Tanggal Tour - Hanya tampil jika event tour (is_tour) dan ada lebih dari satu tanggal pada daftar tiket; setelah lokasi, sebelum Jenis Tiket */}
            {selectedEventFlags.is_tour && availableTourDates.length > 1 && (
              <Select
                label={t('report.filterTourDate')}
                value={selectedTourDate}
                data={availableTourDates}
                onChange={(value) => { if (value) { setSelectedTourDate(value); setSelectedTicket("all"); } }}
                placeholder={t('report.allTourDates')}
                styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
                w={165}
                className="shrink-0"
                size="sm"
              />
            )}

            {/* Filter Jenis Tiket */}
            <Select
              label={t('report.filterTicketType')}
              value={selectedTicket}
              data={availableTickets}
              onChange={(value) => { if (value) setSelectedTicket(value); }}
              placeholder={t('report.allTickets')}
              styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
              w={155}
              className="shrink-0"
              disabled={availableTickets.length <= 1}
              size="sm"
            />

            {/* Filter Sesi - Hanya tampil jika event menggunakan sesi dan ada datanya */}
            {selectedEventFlags.is_session && availableSessions.length > 1 && (
              <Select
                label={t('report.filterSession')}
                value={selectedSession}
                data={availableSessions}
                onChange={(value) => { if (value) setSelectedSession(value); }}
                placeholder={t('report.allSessions')}
                styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
                w={155}
                className="shrink-0"
                size="sm"
              />
            )}

            {/* Filter Status Pembayaran */}
            <Select
              label={t('report.filterPayStatus')}
              placeholder={t('report.allStatus')}
              value={selectedStatus}
              onChange={(value) => value && setSelectedStatus(value)}
              data={[
                { value: "all", label: t('report.allStatus') },
                ...(transactionStatus?.map((status) => ({
                  value: String(status.id),
                  label: status.name,
                })) || []),
              ]}
              styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
              w={165}
              className="shrink-0"
              leftSection={<FontAwesomeIcon icon={faFilter} size="sm" />}
              size="sm"
            />

            {/* Filter Tanggal Pembelian */}
            <DatePickerInput
              label="Tanggal Pembelian"
              placeholder="Pilih tanggal"
              value={selectedDate}
              onChange={setSelectedDate}
              clearable
              styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
              w={160}
              className="shrink-0"
              size="sm"
            />

            {/* Cari / Search */}
            <TextInput
              label={t('report.searchLabel')}
              placeholder={t('report.searchPlaceholder')}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              styles={{ label: { fontSize: '11px', fontWeight: 600, color: '#868e96', marginBottom: 4 } }}
              w={220}
              leftSection={<FontAwesomeIcon icon={faSearch} size="sm" />}
              size="sm"
              className="shrink-0"
            />
          </Flex>
        </Flex>
        </div>

        {/* Tab Content - Data Penjualan */}
        {selectedTab === "transaksi" && (
          <div className="pt-2">
            {/* TABLE TRANSAKSI DENGAN SCROLL */}
            {loading.includes("loadData") ? (
              <TableSkeleton rows={10} cols={9} hasAction />
            ) : (
            <Box style={{ overflowX: 'auto', position: 'relative' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #f0f0f0' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e8e8e8', backgroundColor: '#f5f7fa' }}>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', width: 48 }}>{t('report.colNo')}</th>
                    <th onClick={() => handleSort('tanggal')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>Waktu Beli <span style={{ opacity: sortBy === 'tanggal' ? 1 : 0.3 }}>{sortBy === 'tanggal' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('invoice')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.invoiceNo')} <span style={{ opacity: sortBy === 'invoice' ? 1 : 0.3 }}>{sortBy === 'invoice' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('nama')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colName')} <span style={{ opacity: sortBy === 'nama' ? 1 : 0.3 }}>{sortBy === 'nama' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('email')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('common.email')} <span style={{ opacity: sortBy === 'email' ? 1 : 0.3 }}>{sortBy === 'email' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('report.colPhone')}</th>
                    <th onClick={() => handleSort('tiket')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colTicketName')} <span style={{ opacity: sortBy === 'tiket' ? 1 : 0.3 }}>{sortBy === 'tiket' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('report.colQty')}</th>
                    {selectedEventFlags.is_session && (
                      <th onClick={() => handleSort('sesi')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colSession')} <span style={{ opacity: sortBy === 'sesi' ? 1 : 0.3 }}>{sortBy === 'sesi' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    <th onClick={() => handleSort('harga')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colTicketPrice')} <span style={{ opacity: sortBy === 'harga' ? 1 : 0.3 }}>{sortBy === 'harga' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    {selectedEventFlags.is_domisili && (
                      <th onClick={() => handleSort('domisili')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colDomicile')} <span style={{ opacity: sortBy === 'domisili' ? 1 : 0.3 }}>{sortBy === 'domisili' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('report.colPayMethod')}</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('common.status')}</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', position: 'sticky', right: 0, backgroundColor: '#f5f7fa', zIndex: 2, boxShadow: '-2px 0 5px rgba(0,0,0,0.07)' }}>{t('report.colAction')}</th>
                  </tr>
                </thead>
                <tbody>
                  {processedTransactionData.length > 0 ? (
                    processedTransactionData.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f8fafd')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', textAlign: 'center', width: 48 }}><Text size="sm" c="dimmed" fw={500}>{item.no}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>{item.tanggal_display}</td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm" fw={600}>{item.invoice}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.nama}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="xs" c="dimmed">{item.email}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.telepon}</Text></td>
                        <td style={{ padding: '12px 14px' }}><Text size="sm">{item.tiket}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', textAlign: 'center' }}><Text size="sm">{item.qty}</Text></td>
                        {selectedEventFlags.is_session && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.sesi}</Text></td>
                        )}
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm" fw={600}>{item.harga}</Text></td>
                        {selectedEventFlags.is_domisili && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.domisili}</Text></td>
                        )}
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>{item.payment}</td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>{item.status}</td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', position: 'sticky', right: 0, backgroundColor: 'white', zIndex: 1, boxShadow: '-2px 0 4px rgba(0,0,0,0.06)' }}>{item.action}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={10 + (selectedEventFlags.is_session ? 1 : 0) + (selectedEventFlags.is_domisili ? 1 : 0)} style={{ textAlign: 'center', padding: '40px' }}>
                        <Text>{t('report.noData')}</Text>
                      </td>
                    </tr>
                  )}
                </tbody>
                {processedTransactionData.length > 0 && (
                  <tfoot>
                    <tr style={{ borderTop: '2px solid #e8e8e8', backgroundColor: '#f5f7fa' }}>
                      <td colSpan={7} style={{ padding: '10px 14px', textAlign: 'right' }}>
                        <Text size="sm" fw={700}>{t('report.totalQty')}</Text>
                      </td>
                      <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', textAlign: 'center' }}>
                        <Text size="sm" fw={700}>{totalQtyFiltered.toLocaleString("id-ID")}</Text>
                      </td>
                      <td colSpan={4 + (selectedEventFlags.is_session ? 1 : 0) + (selectedEventFlags.is_domisili ? 1 : 0)} />
                    </tr>
                  </tfoot>
                )}
              </table>
            </Box>
            )}

            {filteredDataList.length > 0 && (
              <Flex justify="space-between" align="center" mt="md" wrap="wrap" gap="sm">
                <Text size="sm" c="dimmed">
                  {t('report.showingTrx', { from: ((currentPage - 1) * itemsPerPageLocal) + 1, to: Math.min(currentPage * itemsPerPageLocal, currentTotal), total: currentTotal })}
                  {isLoadingRemaining && (
                    <span style={{ color: '#228be6', marginLeft: 8 }}>
                      • {t('report.loadingMore')}
                    </span>
                  )}
                  <br />
                  <small>
                    {t('report.pageOf', { page: currentPage, total: lastPageLocal })}
                  </small>
                </Text>

                <Flex gap="md" align="center">
                  <Pagination
                    value={currentPage}
                    onChange={handlePageChange}
                    total={lastPageLocal}
                    radius="md"
                    size="sm"
                    withEdges
                  />
                </Flex>
              </Flex>
            )}
          </div>
        )}

        {/* Tab Content - Data Pemesan */}
        {selectedTab === "pemesan" && (
          <div className="pt-4">
            {/* TABLE PEMESAN DENGAN SCROLL */}
            {loading.includes("loadData") ? (
              <TableSkeleton rows={10} cols={11} hasAction />
            ) : (
            <Box style={{ overflowX: 'auto', position: 'relative' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #f0f0f0' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e8e8e8', backgroundColor: '#f5f7fa' }}>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', width: 48 }}>{t('report.colNo')}</th>
                    <th onClick={() => handleSort('nik')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colIdentityNo')} <span style={{ opacity: sortBy === 'nik' ? 1 : 0.3 }}>{sortBy === 'nik' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('nama')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colAttendeeName')} <span style={{ opacity: sortBy === 'nama' ? 1 : 0.3 }}>{sortBy === 'nama' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('email')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('common.email')} <span style={{ opacity: sortBy === 'email' ? 1 : 0.3 }}>{sortBy === 'email' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('seat_number')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colSeatNumber')} <span style={{ opacity: sortBy === 'seat_number' ? 1 : 0.3 }}>{sortBy === 'seat_number' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('ukuran')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colSize')} <span style={{ opacity: sortBy === 'ukuran' ? 1 : 0.3 }}>{sortBy === 'ukuran' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('alamat')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colAddress')} <span style={{ opacity: sortBy === 'alamat' ? 1 : 0.3 }}>{sortBy === 'alamat' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th onClick={() => handleSort('telepon')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colPhone')} <span style={{ opacity: sortBy === 'telepon' ? 1 : 0.3 }}>{sortBy === 'telepon' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    {selectedEventFlags.is_session && (
                      <th onClick={() => handleSort('sesi')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colSession')} <span style={{ opacity: sortBy === 'sesi' ? 1 : 0.3 }}>{sortBy === 'sesi' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    {selectedEventFlags.is_domisili && (
                      <th onClick={() => handleSort('domisili')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colDomicile')} <span style={{ opacity: sortBy === 'domisili' ? 1 : 0.3 }}>{sortBy === 'domisili' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    {selectedEventFlags.is_age && (
                      <th onClick={() => handleSort('usia')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colAge')} <span style={{ opacity: sortBy === 'usia' ? 1 : 0.3 }}>{sortBy === 'usia' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    {selectedEventFlags.is_church && (
                      <th onClick={() => handleSort('gereja')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colChurch')} <span style={{ opacity: sortBy === 'gereja' ? 1 : 0.3 }}>{sortBy === 'gereja' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    {selectedEventFlags.is_ministryrole && (
                      <th onClick={() => handleSort('pelayanan')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colMinistryRole')} <span style={{ opacity: sortBy === 'pelayanan' ? 1 : 0.3 }}>{sortBy === 'pelayanan' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    )}
                    <th onClick={() => handleSort('tanggal')} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em', cursor: 'pointer' }}>{t('report.colDateCreated')} <span style={{ opacity: sortBy === 'tanggal' ? 1 : 0.3 }}>{sortBy === 'tanggal' && sortDir === 'desc' ? '↓' : '↑'}</span></th>
                    <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#777', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{t('report.colAction')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPemesanData.length > 0 ? (
                    paginatedPemesanData.map((item: any, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f8fafd')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', textAlign: 'center', width: 48 }}><Text size="sm" c="dimmed" fw={500}>{item.no}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm" fw={600}>{item.nik}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.nama}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="xs" c="dimmed">{item.email}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm" fw={600} c="blue">{item.seat_number}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.ukuran}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.alamat}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.telepon}</Text></td>
                        {selectedEventFlags.is_session && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.sesi}</Text></td>
                        )}
                        {selectedEventFlags.is_domisili && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.domisili}</Text></td>
                        )}
                        {selectedEventFlags.is_age && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.usia}</Text></td>
                        )}
                        {selectedEventFlags.is_church && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.gereja}</Text></td>
                        )}
                        {selectedEventFlags.is_ministryrole && (
                          <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm">{item.pelayanan}</Text></td>
                        )}
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}><Text size="sm" c="dimmed">{item.tanggal}</Text></td>
                        <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', textAlign: 'center' }}>
                          <Tooltip label={t('report.editAttendee')} withArrow position="top">
                            <ActionIcon color="blue" variant="light" onClick={() => handleEditPemesan(item)}>
                              <FontAwesomeIcon icon={faPencil} size="sm" />
                            </ActionIcon>
                          </Tooltip>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={13 + (selectedEventFlags.is_session ? 1 : 0) + (selectedEventFlags.is_domisili ? 1 : 0) + (selectedEventFlags.is_age ? 1 : 0) + (selectedEventFlags.is_church ? 1 : 0) + (selectedEventFlags.is_ministryrole ? 1 : 0)} style={{ textAlign: 'center', padding: '40px' }}>
                        <Text>{t('report.noAttendeeData')}</Text>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Box>
            )}

            {pemesanTotalItems > 0 && (
              <Flex justify="space-between" align="center" mt="md" wrap="wrap" gap="sm">
                <Text size="sm" c="dimmed">
                  {t('report.showingAttendee', { from: ((pemesanPage - 1) * pemesanItemsPerPage) + 1, to: Math.min(pemesanPage * pemesanItemsPerPage, pemesanTotalItems), total: pemesanTotalItems })}
                  <br />
                  <small>
                    {t('report.pageOf', { page: Math.min(pemesanPage, pemesanTotalPages), total: pemesanTotalPages })}
                  </small>
                </Text>

                <Pagination
                  value={Math.min(pemesanPage, pemesanTotalPages)}
                  onChange={(page) => setPemesanPage(page)}
                  total={pemesanTotalPages}
                  radius="md"
                  size="sm"
                  withEdges
                />
              </Flex>
            )}
          </div>
        )}


      </Card>

      {/* Modal View Detail Transaksi */}
      <Modal
        opened={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title={
          <Flex align="center" gap="sm">
            <FontAwesomeIcon icon={faReceipt} color="white" />
            <Text fw={600} size="md" c="white">{t('event.transactionDetails')}</Text>
          </Flex>
        }
        size={1000}
        radius="lg"
        styles={{
          header: { backgroundColor: "#0b387c", color: "white", padding: "15px 20px" },
          body: { padding: "24px", backgroundColor: "#fcfcfc" },
          close: { color: "white" },
        }}
      >
        {selectedTransaction && (
          <Stack gap="xl">
            {/* Informasi Transaksi & Informasi Pembeli (sebaris, 2 kolom) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Informasi Transaksi Card */}
              <Card withBorder radius="md" p={0} shadow="xs">
              <div className="bg-gray-50/50 p-4 border-b border-light-grey flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <FontAwesomeIcon icon={faInfoCircle} size="sm" />
                </div>
                <Text fw={700} size="sm" c="dark">{t('report.trxInfo')}</Text>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <Stack gap={2}>
                  <Text size="xs" c="dimmed" fw={500}>{t('report.invoiceNo')}</Text>
                  <Flex align="center" gap="xs" style={{ minWidth: 0 }}>
                    <Text size="sm" fw={600} className="font-mono" style={{ wordBreak: "break-all", lineHeight: 1.4 }}>{selectedTransaction.invoice_no}</Text>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      flex="none"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedTransaction.invoice_no || "");
                        notifications.show({
                          title: t('common.success'),
                          message: t('report.copied'),
                          color: "green",
                          icon: <FontAwesomeIcon icon={faCheckCircle} />,
                          autoClose: 2000,
                        });
                      }}
                    >
                      <FontAwesomeIcon icon={faCopy} size="xs" />
                    </ActionIcon>
                  </Flex>
                </Stack>
                <Stack gap={2}>
                  <Text size="xs" c="dimmed" fw={500}>{t('common.status')}</Text>
                  <Badge
                    size="sm"
                    variant="light"
                    color={transactionStatus?.find((z) => z.id == selectedTransaction.transaction_status_id)?.bgcolor}
                    radius="xl"
                    leftSection={<FontAwesomeIcon icon={faCheckCircle} size="xs" />}
                    px="sm"
                  >
                    {transactionStatus?.find((z) => z.id == selectedTransaction.transaction_status_id)?.name}
                  </Badge>
                </Stack>
                <Stack gap={2}>
                  <Text size="xs" c="dimmed" fw={500}>{t('report.trxDate')}</Text>
                  <Text size="sm" fw={600}>
                    {selectedTransaction.payment_date ? moment(selectedTransaction.payment_date).format("DD MMM YYYY, HH:mm") : "-"}
                  </Text>
                </Stack>
                <Stack gap={2}>
                  <Text size="xs" c="dimmed" fw={500}>{t('event.paymentMethod')}</Text>
                  {selectedTransaction.payment_method ? (
                    (() => {
                      const paymentMethodInfo = getPaymentMethod(selectedTransaction.payment_method);
                      return (
                        <Flex align="center" gap="xs">
                          {paymentMethodInfo?.icon && (
                            <FontAwesomeIcon icon={paymentMethodInfo.icon} size="xs" className="text-gray-500 shrink-0" />
                          )}
                          <Text size="sm" fw={600} className="capitalize">{paymentMethodInfo?.label || selectedTransaction.payment_method.payment_name || "-"}</Text>
                        </Flex>
                      );
                    })()
                  ) : (
                    <Text size="sm" fw={600}>-</Text>
                  )}
                </Stack>
              </div>
            </Card>

            {/* Informasi Pembeli Card */}
            <Card withBorder radius="md" p={0} shadow="xs">
              <div className="bg-gray-50/50 p-4 border-b border-light-grey flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <FontAwesomeIcon icon={faUser} size="sm" />
                </div>
                <Text fw={700} size="sm" c="dark">{t('report.buyerInfo')}</Text>
              </div>
              <div className="divide-y divide-light-grey">
                <Flex justify="space-between" align="center" gap="md" p="md">
                  <Flex align="center" gap="sm" flex="none">
                    <FontAwesomeIcon icon={faUser} size="xs" className="text-gray-400" />
                    <Text size="xs" c="dimmed" fw={500}>{t('common.name')}</Text>
                  </Flex>
                  <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                    {selectedTransaction.identities?.find((id) => id.is_pemesan == 1)?.full_name || selectedTransaction.identities?.[0]?.full_name || "-"}
                  </Text>
                </Flex>
                <Flex justify="space-between" align="center" gap="md" p="md">
                  <Flex align="center" gap="sm" flex="none">
                    <FontAwesomeIcon icon={faEnvelope} size="xs" className="text-gray-400" />
                    <Text size="xs" c="dimmed" fw={500}>{t('common.email')}</Text>
                  </Flex>
                  <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                    {selectedTransaction.identities?.find((id) => id.is_pemesan == 1)?.email || selectedTransaction.identities?.[0]?.email || "-"}
                  </Text>
                </Flex>
                <Flex justify="space-between" align="center" gap="md" p="md">
                  <Flex align="center" gap="sm" flex="none">
                    <FontAwesomeIcon icon={faGlobe} size="xs" className="text-gray-400" />
                    <Text size="xs" c="dimmed" fw={500}>{t('report.trxType')}</Text>
                  </Flex>
                  <Text size="sm" fw={600} className="capitalize">{selectedTransaction.type_transaction || "-"}</Text>
                </Flex>
              </div>
            </Card>
            </div>

            {/* Pemilik Tiket */}
            <Card withBorder radius="md" p={0} shadow="xs">
              <div className="bg-gray-50/50 p-4 border-b border-light-grey flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                  <FontAwesomeIcon icon={faTicketAlt} size="sm" />
                </div>
                <Text fw={700} size="sm" c="dark">{t('report.ticketHolders')}</Text>
              </div>
              <div className="p-4">
                {selectedTransaction.identities && selectedTransaction.identities.length > 0 ? (
                  <Accordion variant="separated" radius="md" chevron={<FontAwesomeIcon icon={faChevronDown} />}>
                    {selectedTransaction.identities.map((identity: any, idx: number) => {
                      const matchedTicket = selectedTransaction.tickets?.find(
                        (t: any) => String(t.event_ticket_id) === String(identity.event_ticket_id)
                      );
                      const ticketName = matchedTicket?.has_event_ticket?.name || "-";
                      return (
                        <Accordion.Item key={identity.id || idx} value={`pemilik-${idx}`} style={{ border: '1px solid #f0f0f0' }}>
                          <Accordion.Control icon={<FontAwesomeIcon icon={faUser} size="xs" className="text-gray-400" />}>
                            <div className="flex items-center justify-between gap-2">
                              <Text size="sm" fw={600}>{identity.full_name || "-"}</Text>
                              <Text size="xs" c="dimmed">{ticketName}</Text>
                            </div>
                          </Accordion.Control>
                          <Accordion.Panel>
                            <Stack gap="xs">
                              <Flex justify="space-between" align="center" gap="md">
                                <Flex align="center" gap="sm" flex="none">
                                  <FontAwesomeIcon icon={faUser} size="xs" className="text-gray-400" />
                                  <Text size="xs" c="dimmed" fw={500}>{t('fullName')}</Text>
                                </Flex>
                                <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                                  {identity.full_name || "-"}
                                </Text>
                              </Flex>
                              <Flex justify="space-between" align="center" gap="md">
                                <Flex align="center" gap="sm" flex="none">
                                  <FontAwesomeIcon icon={faEnvelope} size="xs" className="text-gray-400" />
                                  <Text size="xs" c="dimmed" fw={500}>{t('common.email')}</Text>
                                </Flex>
                                <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                                  {identity.email || "-"}
                                </Text>
                              </Flex>
                              <Flex justify="space-between" align="center" gap="md">
                                <Flex align="center" gap="sm" flex="none">
                                  <FontAwesomeIcon icon={faPhone} size="xs" className="text-gray-400" />
                                  <Text size="xs" c="dimmed" fw={500}>{t('event.phoneNo')}</Text>
                                </Flex>
                                <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                                  {identity.no_telp || "-"}
                                </Text>
                              </Flex>
                              <Flex justify="space-between" align="center" gap="md">
                                <Flex align="center" gap="sm" flex="none">
                                  <FontAwesomeIcon icon={faTicketAlt} size="xs" className="text-gray-400" />
                                  <Text size="xs" c="dimmed" fw={500}>Nama Tiket</Text>
                                </Flex>
                                <Text size="sm" fw={600} ta="right" style={{ maxWidth: "60%", wordBreak: "break-word" }}>
                                  {ticketName}
                                </Text>
                              </Flex>
                            </Stack>
                          </Accordion.Panel>
                        </Accordion.Item>
                      );
                    })}
                  </Accordion>
                ) : (
                  <div className="p-4 text-center">
                    <Text size="sm" c="dimmed">{t('report.noTicketHolderData')}</Text>
                  </div>
                )}
              </div>
            </Card>

            {/* Ringkasan Pembayaran */}
            <Card radius="md" p="md" withBorder style={{ borderColor: "#e9ecef" }}>
              <Stack gap="sm">
                <Text fw={700} size="sm">{t('merchDetail.paymentSummary')}</Text>

                {modalTicketSubtotal > 0 && (
                  <Flex justify="space-between" align="center" gap="md">
                    <Text size="sm" c="dimmed">{t('report.ticketSubtotal', { count: selectedTransaction.tickets?.length ?? 0 })}</Text>
                    <Text size="sm" fw={600}>Rp {modalTicketSubtotal.toLocaleString("id-ID")}</Text>
                  </Flex>
                )}

                {modalMerchSubtotal > 0 && (
                  <Flex justify="space-between" align="center" gap="md">
                    <Text size="sm" c="dimmed">{t('report.merchSubtotal', { count: selectedTransaction.transaction_merches?.length ?? 0 })}</Text>
                    <Text size="sm" fw={600}>Rp {modalMerchSubtotal.toLocaleString("id-ID")}</Text>
                  </Flex>
                )}

                {modalAdminFee > 0 && (
                  <Flex justify="space-between" align="center" gap="md">
                    <Text size="sm" c="dimmed">{t('merchDetail.adminFee')}</Text>
                    <Text size="sm" fw={600}>Rp {modalAdminFee.toLocaleString("id-ID")}</Text>
                  </Flex>
                )}

                {modalPpn > 0 && (
                  <Flex justify="space-between" align="center" gap="md">
                    <Text size="sm" c="dimmed">{t('report.ppn')}</Text>
                    <Text size="sm" fw={600}>Rp {modalPpn.toLocaleString("id-ID")}</Text>
                  </Flex>
                )}

                <Divider />

                <Flex justify="space-between" align="center" gap="md">
                  <Text fw={700} size="sm" c="dimmed">{t('totalPayment')}</Text>
                  <Text fw={700} size="xl" c="dark">
                    Rp {(selectedTransaction.total_price || 0).toLocaleString("id-ID")}
                  </Text>
                </Flex>
              </Stack>
            </Card>

            {/* Detail Item (Accordion) */}
            <Accordion variant="separated" radius="md" chevron={<FontAwesomeIcon icon={faChevronDown} />}>
              {selectedTransaction.tickets && selectedTransaction.tickets.length > 0 && (
                <Accordion.Item value="tickets" style={{ border: '1px solid #f0f0f0' }}>
                  <Accordion.Control icon={<FontAwesomeIcon icon={faTicketAlt} color="#3b82f6" />}>
                    <Flex align="center" gap="sm">
                      <Text fw={700} size="sm">{t('report.ticketDetails')}</Text>
                      <Badge size="xs" color="blue" variant="filled" radius="sm">{selectedTransaction.tickets.length} ITEM</Badge>
                    </Flex>
                  </Accordion.Control>
                  <Accordion.Panel>
                    <Stack gap="xs">
                      {selectedTransaction.tickets.map((ticket, index) => (
                        <div key={index} className="p-3 bg-white border border-light-grey rounded-md">
                          <Flex justify="space-between" align="start" gap="md" mb={4}>
                            <div style={{ minWidth: 0 }}>
                              <Text fw={600} size="sm">{ticket.has_event_ticket?.name || "Tiket"}</Text>
                              {ticket.event_session?.session_name && (
                                <Text size="xs" c="dimmed" fw={500}>{t('report.sessionLabel', { session: ticket.event_session.session_name })}</Text>
                              )}
                            </div>
                            <Text fw={600} size="sm" flex="none">Rp {(ticket.price || 0).toLocaleString("id-ID")}</Text>
                          </Flex>
                          <Divider />
                          <Flex justify="space-between" align="center" gap="md" mt={8}>
                            <Text size="xs" c="dimmed" fw={500}>{t('report.qtyTickets', { qty: ticket.qty_ticket })}</Text>
                            <Text size="xs" fw={700} ta="right">
                              Subtotal: Rp {(Number(ticket.subtotal_price) || (ticket.price || 0) * (ticket.qty_ticket || 1)).toLocaleString("id-ID")}
                            </Text>
                          </Flex>
                        </div>
                      ))}
                    </Stack>
                  </Accordion.Panel>
                </Accordion.Item>
              )}

              {selectedTransaction.transaction_merches && selectedTransaction.transaction_merches.length > 0 && (
                <Accordion.Item value="merch" style={{ border: '1px solid #f0f0f0' }}>
                  <Accordion.Control icon={<FontAwesomeIcon icon={faTshirt} color="#10b981" />}>
                    <Flex align="center" gap="sm">
                      <Text fw={700} size="sm">{t('report.merchDetails')}</Text>
                      <Badge size="xs" color="green" variant="filled" radius="sm">{selectedTransaction.transaction_merches.length} ITEM</Badge>
                    </Flex>
                  </Accordion.Control>
                  <Accordion.Panel>
                    <Stack gap="xs">
                      {selectedTransaction.transaction_merches.map((merch: any, index: number) => (
                        <div key={index} className="p-3 bg-white border border-light-grey rounded-md">
                          <Flex justify="space-between" align="start" gap="md" mb={4}>
                            <div style={{ minWidth: 0 }}>
                              <Text fw={600} size="sm">Merchandise {index + 1}</Text>
                              {merch.product_variant?.varian_name && (
                                <Text size="xs" c="dimmed" fw={500}>{merch.product_variant.varian_name}</Text>
                              )}
                            </div>
                            <Text fw={600} size="sm" flex="none">Rp {parseFloat(merch.price || "0").toLocaleString("id-ID")}</Text>
                          </Flex>
                          <Divider />
                          <Flex justify="space-between" align="center" gap="md" mt={8}>
                            <Text size="xs" c="dimmed" fw={500}>Qty: {merch.qty} pcs</Text>
                            <Text size="xs" fw={700} ta="right">
                              Subtotal: Rp {(parseFloat(merch.subtotal) || parseFloat(merch.price || "0") * (merch.qty || 0)).toLocaleString("id-ID")}
                            </Text>
                          </Flex>
                          {merch.noted && (
                            <Text size="xs" c="dimmed" mt={8}>{t('report.note', { note: merch.noted })}</Text>
                          )}
                        </div>
                      ))}
                    </Stack>
                  </Accordion.Panel>
                </Accordion.Item>
              )}
            </Accordion>

            {/* Footer Buttons */}
            <Flex gap="md" mt="md">
              <Button
                variant="outline"
                color="blue"
                fullWidth
                radius="md"
                h={44}
                leftSection={<FontAwesomeIcon icon={faDownload} />}
                component="a"
                href={`${config['wsUrl']}transaction-document/${selectedTransaction?.invoice_no}`}
                target="_blank"
              >
                {t('report.downloadInvoice')}
              </Button>
              <Button
                variant="filled"
                color="blue"
                fullWidth
                radius="md"
                h={44}
                leftSection={<FontAwesomeIcon icon={faPrint} />}
                onClick={() => window.open(`https://kolektix.com/success/${selectedTransaction?.invoice_no}`, "_blank", "noopener,noreferrer")}
              >
                {t('report.viewInvoice')}
              </Button>
            </Flex>
          </Stack>
        )}
      </Modal>

      {/* Modal Edit Pemesan */}
      <Modal
        opened={editPemesanModalOpen}
        onClose={() => setEditPemesanModalOpen(false)}
        title={
          <Flex align="center" gap="sm">
            <FontAwesomeIcon icon={faPencil} color="white" />
            <Text fw={600} size="md" c="white">{t('report.editAttendeeTitle')}</Text>
          </Flex>
        }
        radius="md"
        styles={{
          header: { backgroundColor: "#0b387c", color: "white", padding: "15px 20px" },
          body: { padding: "20px" },
          close: { color: "white" },
        }}
      >
        <Stack gap="md">
          <TextInput
            label={t('fullName')}
            placeholder={t('report.enterFullName')}
            value={editIdentityForm.full_name}
            onChange={(e) => setEditIdentityForm({ ...editIdentityForm, full_name: e.target.value })}
            required
          />
          <TextInput
            label={t('common.email')}
            placeholder={t('report.enterEmail')}
            value={editIdentityForm.email}
            onChange={(e) => setEditIdentityForm({ ...editIdentityForm, email: e.target.value })}
            required
          />
          <TextInput
            label={t('common.phone')}
            placeholder={t('report.enterPhone')}
            value={editIdentityForm.no_telp}
            onChange={(e) => setEditIdentityForm({ ...editIdentityForm, no_telp: e.target.value })}
            required
          />
          <TextInput
            label={t('ktpNumber')}
            placeholder={t('report.enterNik')}
            value={editIdentityForm.nik}
            onChange={(e) => setEditIdentityForm({ ...editIdentityForm, nik: e.target.value })}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="outline" onClick={() => setEditPemesanModalOpen(false)} disabled={loading.includes("savePemesan")}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleSavePemesan}
              loading={loading.includes("savePemesan")}
              leftSection={<FontAwesomeIcon icon={faSave} />}
              bg="#0b387c"
            >
              {t('crew.saveChanges')}
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Modal Konfirmasi Check-in Manual */}
      <Modal
        opened={isCheckinModalOpen}
        onClose={() => setIsCheckinModalOpen(false)}
        title={
          <Flex align="center" gap="sm">
            <FontAwesomeIcon icon={faQrcode} color="white" />
            <Text fw={600} size="md" c="white">{t('checkinReport.confirmManualCheckin')}</Text>
          </Flex>
        }
        radius="md"
        styles={{
          header: { backgroundColor: "#0b387c", color: "white", padding: "15px 20px" },
          body: { padding: "20px" },
          close: { color: "white" },
        }}
      >
        <Stack gap="md">
          <Text size="sm">{t('checkinReport.confirmCheckinDesc')}</Text>

          <Box p="md" bg="gray.0" style={{ borderRadius: 8, border: '1px solid #eef0f2' }}>
            <Stack gap={8}>
              <Flex justify="space-between" align="center">
                <Text size="sm" fw={600} c="dimmed">{t('checkinReport.nameLabel')}</Text>
                <Text size="sm" fw={700}>{selectedCheckin?.nama}</Text>
              </Flex>
              <Flex justify="space-between" align="center">
                <Text size="sm" fw={600} c="dimmed">{t('checkinReport.invoiceLabel')}</Text>
                <Text size="sm" fw={700} className="font-mono">{selectedCheckin?.invoice}</Text>
              </Flex>
              <Flex justify="space-between" align="center">
                <Text size="sm" fw={600} c="dimmed">{t('checkinReport.ticketCodeLabel')}</Text>
                <Text size="sm" fw={700} c="blue" className="font-mono">{selectedCheckin?.qr_code}</Text>
              </Flex>
            </Stack>
          </Box>

          <Group justify="flex-end" mt="md">
            <Button variant="outline" onClick={() => setIsCheckinModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleManualCheckin}
              loading={checkingIn}
              bg="#0b387c"
            >
              {t('checkinReport.confirmCheckin')}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
};

export default Merch;