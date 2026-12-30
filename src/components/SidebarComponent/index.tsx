// import React, { ReactNode, useEffect, useState, useMemo } from "react";
// import Link from "next/link";
// import Logo from "../../assets/images/logo-creator-white.png";
// import LogoSquare from "../../assets/images/logosquare.png";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import useLoggedUser from "@/utils/useLoggedUser";
// import {
//   faChevronCircleDown,
//   faBell as Bell,
//   faTicket,
//   faBars,
//   faClose,
//   faHome,
//   faHouse,
//   faBriefcase,
//   faGift,
//   faStar,
//   faLocationDot,
//   faBuildingColumns,
//   faChevronLeft,
//   faChevronRight,
//   faUpload,
//   faEye,
//   faTableColumns,
//   faRightFromBracket,
//   faSquareArrowUpRight,
// } from "@fortawesome/free-solid-svg-icons";
// import Cookies from "js-cookie";
// import { faBell, faFileLines, faIdBadge, faCalendar, faArrowAltCircleRight, faMap, faArrowAltCircleLeft, faCalendarDays, faBookmark, faEdit, faMessage, IconDefinition, faUser } from "@fortawesome/free-regular-svg-icons";
// import { UserProps } from "@/utils/globalInterface";
// import { toast } from "react-toastify";
// import { useRouter } from "next/router";
// import Fade from "../Transition";
// import Avatar from "../../assets/images/avatar.jpg";
// import Image from "next/image";
// import Button from "../Button";
// import Burgers from "../Burgers";
// import { truncate } from "fs";
// import { useParams } from "next/navigation";
// import { Get } from "@/utils/REST";
// import config from "@/Config";
// import axios from "axios";
// import { useClickOutside } from "@mantine/hooks";
// import { Flex, Stack, Text, Tooltip } from "@mantine/core";
// import { Icon } from "@iconify/react/dist/iconify.js";

// interface SaldoData {
//   status: boolean;
//   creator_id?: number;
//   total_event_transaction?: number;
//   total_event_withdraw?: number;
//   event_saldo?: number;
//   total_order_product?: number;
//   total_saldo?: number;
// }

// type SidebarData = {
//   id: number;
//   name: string;
//   icon?: IconDefinition;
//   iconify?: string;
//   link?: string;
//   role: UserProps["role"];
//   submenu?: Omit<SidebarData, "submenu">;
//   visible?: boolean; // ✅ Tambah ini
// }[];

// const profileData: SidebarData[number]["submenu"] = [
//   {
//     id: 1,
//     name: "Profile Saya",
//     icon: faIdBadge,
//     link: "/dashboard/profile",
//     role: "Pembeli",
//   },
//   {
//     id: 2,
//     name: "Profile Creator",
//     icon: faIdBadge,
//     link: "/dashboard/profile",
//     role: "Creator",
//   },
//   {
//     id: 3,
//     name: "Alamat Saya",
//     icon: faMap,
//     link: "/dashboard/profile/address",
//     role: "Pembeli",
//   },
//   {
//     id: 4,
//     name: "Alamat Saya",
//     icon: faMap,
//     link: "/dashboard/profile/address",
//     role: "Creator",
//   },
//   {
//     id: 5,
//     name: "Informasi Legal",
//     icon: faFileLines,
//     link: "/dashboard/legal",
//     role: "Creator",
//   },
//   {
//     id: 6,
//     name: "Rekening Saya",
//     icon: faBuildingColumns,
//     link: "/dashboard/bank",
//     role: "Creator",
//   },
// ];

// const sidebarData: SidebarData = [
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Creator", iconify: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Staff", iconify: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard/user", role: "Pembeli", iconify: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard/admin", role: "Admin", iconify: undefined },
//   { id: 1, name: "Event", iconify: "mdi:event-star", link: "/dashboard/admin/event", role: "Admin" },
//   { id: 6, name: "Merchandise", icon: faGift, role: "Admin", link: "/dashboard/admin/merchandise" },
//   { id: 6, name: "Venue", icon: faLocationDot, role: "Admin", link: "/dashboard/admin/venue" },
//   { id: 6, name: "Lowongan", icon: faBriefcase, role: "Admin", link: "/dashboard/admin/vacancy" },
//   { id: 6, name: "Talenta", icon: faStar, role: "Admin", link: "/dashboard/admin/talenta" },
//   {
//     id: 6,
//     name: "Kelola Role",
//     icon: faUser,
//     role: "Admin",
//     submenu: [
//       {
//         id: 1,
//         name: "User",
//         icon: faUser,
//         link: "/dashboard/admin/user",
//         role: "Admin",
//       },
//       {
//         id: 1,
//         name: "Creator",
//         icon: faUser,
//         link: "/dashboard/admin/creator",
//         role: "Admin",
//       },
//       {
//         id: 1,
//         name: "Permission",
//         icon: faUser,
//         link: "/dashboard/admin/permission",
//         role: "Admin",
//       },
//       {
//         id: 1,
//         name: "Role",
//         icon: faUser,
//         link: "/dashboard/admin/role",
//         role: "Admin",
//       },
//     ],
//   },

//   { id: 1, name: "Bookmark", link: "/dashboard/bookmark", role: "Pembeli", iconify: "material-symbols:bookmark" },
//   { id: 2, name: "Tiket Saya", icon: faTicket, link: "/dashboard/my-ticket", role: "Pembeli" },
//   { id: 3, name: "Merchandise Saya", icon: faGift, link: "/dashboard/my-merchandise", role: "Pembeli" },
//   {
//     id: 3,
//     name: "Event",
//     iconify: "mdi:event-star",
//     role: "Staff",
//     submenu: [
//       {
//         id: 1,
//         name: "Event Saya",
//         icon: faCalendar,
//         link: "/dashboard/my-event",
//         role: "Staff",
//       },
//       {
//         id: 1,
//         name: "Check In Event",
//         iconify: "lets-icons:in",
//         link: "/dashboard/my-event/checkin",
//         role: "Staff",
//       },
//       {
//         id: 1,
//         name: "Report Event",
//         iconify: "carbon:report",
//         link: "/dashboard/my-event/report",
//         role: "Staff",
//       },

//     ],
//   },
//   {
//     id: 3,
//     name: "Event",
//     iconify: "mdi:event-star",
//     role: "Creator",
//     submenu: [
//       {
//         id: 1,
//         name: "Event Saya",
//         icon: faCalendar,
//         link: "/dashboard/my-event",
//         role: "Creator",
//       },
//       {
//         id: 1,
//         name: "Check In Event",
//         iconify: "lets-icons:in",
//         link: "/dashboard/my-event/checkin",
//         role: "Creator",
//       },
//       {
//         id: 1,
//         name: "Report Event",
//         iconify: "carbon:report",
//         link: "/dashboard/my-event/report",
//         role: "Creator",
//       },
//       {
//         id: 1,
//         name: "Ticket OTS",
//         icon: faTicket,
//         link: "/dashboard/my-event/ticket-ots",
//         role: "Creator",
//       },
//       {
//         id: 1,
//         name: "Crew Event",
//         icon: faUser,
//         link: "/dashboard/my-event/crew",
//         role: "Creator",
//       },
//       {
//         id: 1,
//         name: "Voucher",
//         icon: faTicket,
//         link: "/dashboard/my-event/voucher",
//         role: "Creator",
//       },
//     ],
//   },
//   // { id: 4, name: "Lowongan", icon: faBriefcase, link: "/dashboard/vacancy", role: "Creator" },
//   // { id: 20, name: "Transaksi Lainnya", iconify: "icon-park-solid:transaction", link: "/dashboard/transaction", role: "Pembeli" },
//   // { id: 5, name: "Profile Talenta", icon: faStar, link: "/dashboard/talenta", role: "Pembeli" },
//   {
//     id: 6,
//     name: "Merchandise",
//     icon: faGift,
//     role: "Creator",
//     submenu: [
//       {
//         id: 1,
//         name: "Kelola Merchandise",
//         icon: faGift,
//         link: "/dashboard/merch",
//         role: "Creator",
//       },
//       {
//         id: 2,
//         name: "Transaksi Merchandise",
//         iconify: "icon-park-outline:transaction",
//         link: "/dashboard/merch-transaction",
//         role: "Creator",
//       },
//       {
//         id: 3,
//         name: "POS Merchandise",
//         iconify: "hugeicons:cashier",
//         link: "/dashboard/merch-pos",
//         role: "Creator",
//       },
//       {
//         id: 4,
//         name: "Pengambilan Merchandise",
//         iconify: "hugeicons:cashier",
//         link: "/dashboard/merch-pickup",
//         role: "Creator",
//       },
//     ],
//   },
//   // {
//   //   id: 7,
//   //   name: "Venue",
//   //   icon: faLocationDot,
//   //   role: "Creator",
//   //   submenu: [
//   //     {
//   //       id: 1,
//   //       name: "Kelola Venue",
//   //       icon: faLocationDot,
//   //       link: "/dashboard/venue",
//   //       role: "Creator",
//   //     },
//   //     {
//   //       id: 1,
//   //       name: "Transaksi Venue",
//   //       iconify: "icon-park-outline:transaction",
//   //       link: "/dashboard/venue-transaction",
//   //       role: "Creator",
//   //     },
//   //     {
//   //       id: 1,
//   //       name: "Buat Booking Venue",
//   //       iconify: "fluent:form-48-regular",
//   //       link: "/dashboard/venue-pos",
//   //       role: "Creator",
//   //     },
//   //   ],
//   // },
//   { id: 8, name: "Pesan", icon: faMessage, link: "/dashboard/chat", role: "Pembeli" },
//   { id: 8, name: "Pesan", icon: faMessage, link: "/dashboard/chat-creator", role: "Creator" },
//   { id: 9, name: "Account Saya", icon: faIdBadge, role: "Creator", submenu: profileData },
//   { id: 9, name: "Account Saya", icon: faIdBadge, role: "Pembeli", submenu: profileData },
// ];

// const SidebarComponent = ({ children }: { children: ReactNode }) => {
//   const router = useRouter();
//   const { slug } = router.query;
//   const users = useLoggedUser();
//   const { route } = router;
//   const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
//   const [openMenu, setOpenMenu] = useState<{ [key: number]: boolean }>({});
//   const [userData, setUserData] = useState<UserProps>();
//   const [hasCreator, setHasCreator] = useState<boolean>(false);
//   const [pop, setIsPop] = useState<boolean>(true);
//   const [role, setRole] = useState<UserProps["role"]>("Pembeli");
//   const [open, setOpen] = useState<boolean>(false);
//   const [showNotifications, setShowNotifications] = useState<boolean>(false);
//   const [hasNotification, setHasNotification] = useState<boolean>(false);
//   const [collapse, setCollapse] = useState<boolean>(false);
//   const current = Cookies.get("hasCreator");
//   const params = useParams();
//   const [withdrawData, setWithdrawData] = useState<any[]>([]);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [user, setUser] = useState<any>(null);
//   const [saldoData, setSaldoData] = useState<SaldoData | null>(null);
//   const loggedUser = useLoggedUser();

//   useEffect(() => {
//     const creatorId = loggedUser?.has_creator?.id;
//     console.log("Creator ID:", creatorId);

//     if (creatorId) {
//       getSaldoData(creatorId);
//     }
//   }, [loggedUser]);

//   const getSaldoData = async (creatorId: number) => {
//     console.log("getSaldoData dipanggil"); // Debug: cek apakah function dijalankan
//     setLoading(true);
//     try {
//       const token = Cookies.get("token") || process.env.NEXT_PUBLIC_AUTH_TOKEN;
//       console.log("Token:", token ? "Ada" : "Tidak ada"); // Debug: cek token
//       console.log("URL:", `${config.wsUrl}creator/${creatorId}/saldo`); // Debug: cek URL

//       const response = await axios.get(`${config.wsUrl}creator/${creatorId}/saldo`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       console.log("Response full:", response); // Debug: cek response lengkap
//       console.log("Response status:", response.status); // Debug: cek status code

//       if (response && response.data) {
//         setSaldoData(response.data);
//         console.log(response.data, "saldo data");
//       }
//     } catch (error) {
//       console.error("Error fetching saldo data:", error);
//       // Tambahan debug error
//       if (axios.isAxiosError(error)) {
//         console.error("Response error:", error.response?.data);
//         console.error("Status code:", error.response?.status);
//       }
//     } finally {
//       setLoading(false);
//       console.log("Loading selesai"); // Debug: cek apakah finally dijalankan
//     }
//   };

//   const outsideClick = useClickOutside(() => {
//     if (window?.innerWidth < 768) {
//       setCollapse(false);
//     }
//   });
//   const outsideClickMenu = useClickOutside(() => {
//     setShowUserMenu(false);
//   });
//   useEffect(() => {
//     const userDataCookie = Cookies.get("user");
//     if (userDataCookie) {
//       try {
//         setUser(JSON.parse(userDataCookie));
//       } catch (err) {
//         console.error("Failed to parse user data:", err);
//       }
//     }
//   }, []);

//   const canAccessMerchandise = () => {
//     // Cek 1: User harus punya creator profilefcon
//     if (!user?.has_creator) return false;

//     // Cek 2: User harus punya permission untuk module Merchandise (module_id: 2)
//     const hasMerchPermission = user?.permissions?.some((perm: any) => perm.module_id === 2);

//     return hasMerchPermission;
//   };

//   useEffect(() => {
//     const userCookie = Cookies.get("user");
//     const userDataCookie = Cookies.get("user_data");

//     if (userCookie) {
//       try {
//         const parsed = JSON.parse(userCookie);
//         setUser(parsed);
//       } catch (err) {
//         console.error("❌ Parse error:", err);
//       }
//     } else if (userDataCookie) {
//       try {
//         const parsed = JSON.parse(userDataCookie);
//         setUser(parsed);
//       } catch (err) {
//         console.error("❌ Parse error:", err);
//       }
//     }
//   }, [users, role]);

//   const filteredSidebarData = useMemo(() => {
//     console.log("🔄 Filtering menu with role:", role, "and user:", user?.name);

//     return sidebarData
//       .filter((el) => el.role === role)
//       .filter((el) => {
//         if (el.id === 6 && el.name === "Merchandise" && role === "Creator") {
//           const canAccess = canAccessMerchandise();
//           console.log("🎯 Merchandise access:", canAccess);
//           return canAccess;
//         }
//         return true;
//       });
//   }, [role, user]); // ✅ Re-calculate saat role atau user berubah

//   const getWithdrawData = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(`${config.wsUrl}withdraw`);
//       const result = response.data;

//       if (Array.isArray(result.data)) {
//         console.log("Data withdraw:", result.data);
//         setWithdrawData(result.data);
//       } else {
//         console.warn("Fetched data is not an array:", result);
//         setWithdrawData([]);
//       }
//     } catch (err) {
//       console.error("Error fetching withdraw data:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getWithdrawData();
//   }, []);

//   const toggleSubmenu = (id: number) => {
//     setOpenMenu((prevState) => ({
//       ...prevState,
//       [id]: !prevState[id],
//     }));
//   };
//   useEffect(() => {
//     if (users) {
//       setUserData(users);
//       if (route === "/dashboard/user") {
//         if (!!users.has_creator) setHasCreator(true);
//         setRole("Pembeli");
//       } else {
//         if (!!users.has_creator || users?.role == "Staff") {
//           setHasCreator(true);
//         }
//         setRole(users?.role ?? "Pembeli");
//       }
//     }
//   }, [users]);

//   // useEffect(() => {
//   //     if (current === 'true' && hasCreator) {
//   //         setRole(users?.role ?? 'Creator');
//   //     } else {
//   //         setRole('Pembeli');
//   //     }
//   // }, [current, hasCreator]);

//   useEffect(() => {
//     // if (route === '/dashboard/user') {
//     //     setRole('Pembeli');
//     // }
//   }, [route]);

//   const [visible, setIsVisible] = useState<boolean>(false);

//   useEffect(() => {
//     let timeout: NodeJS.Timeout;
//     if (!collapse) {
//       timeout = setTimeout(() => {
//         setIsVisible(false);
//       }, 75);
//     } else {
//       timeout = setTimeout(() => {
//         setIsVisible(true);
//       }, 400);
//     }

//     return () => clearTimeout(timeout);
//   }, [collapse]);

//   const handleLogout = () => {
//     Cookies.remove("token", { path: "/" });
//     Cookies.remove("user_data", { path: "/" });
//     Cookies.remove("prevPath", { path: "/" });
//     Cookies.remove("ticketCount", { path: "/" });
//     if (route !== "/") {
//       router.push("/").then(() => window.location.reload());
//     } else {
//       window.location.reload();
//     }
//   };

//   const handleItemClick = () => {
//     setCollapse(false);
//   };

//   return (
//     <div>
//       <div className="flex max-w-[100vw] !overflow-x-hidden">
//         <nav
//           ref={outsideClick}
//           className={`
//                         fixed md:static shrink-0
//                         flex flex-col
//                         bg-primary-darker duration-300 left-0 h-[100vh]
//                         overflow-y-hidden scrollbar-gutter transition-all ease-in-out delay-150 z-50
//                         ${collapse ? "w-[280px]" : "w-0 md:w-[65px]"}
//                     `}
//         >
//           <ul className={`w-full flex-grow overflow-x-hidden ${collapse ? "" : "overflow-y-hidden"}`}>
//             <li className={`${collapse ? "px-5 py-4" : "px-3 py-3"} bg-[#031f4d]`}>
//               <Link href="/" className="flex items-center justify-center">
//                 {collapse ? (
//                   <Image src={Logo} alt="Logo" className="w-1/2" />
//                 ) : (
//                   <Image src={LogoSquare} alt="Logo" className={` ${collapse ? "opacity-0" : "opacity-100 "} transition-all delay-300 ease-in-out w-[40px] h-[40px] object-contain`} />
//                 )}
//               </Link>
//             </li>
//             <li className="border border-[#1b3a6a] border-x-0 border-t-0 p-2 mb-3 mt-2">
//               <div className="flex items-center gap-3 px-3 [&_*]:!text-white w-full">
//                 <Image src={Avatar} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
//                 {visible && (
//                   <>
//                     <div className={`w-full ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `}>
//                       <p className="text-sm">{userData && userData.has_creator ? userData.has_creator?.name : userData?.name}</p>
//                       <p className="text-[10px] ">{role}</p>
//                     </div>
//                     <div>
//                       {hasCreator && role != "Staff" && (
//                         <button className={`bg-[#1b3a6a] w-8 h-8 rounded-md ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `} onClick={() => setIsPop(!pop)}>
//                           <FontAwesomeIcon icon={faChevronCircleDown} className={`${pop ? "rotate-0" : "rotate-180"}  ${collapse ? "opacity-100" : "opacity-0"} transition-transform delay-100 ease-in-out duration-200 text-white`} />
//                         </button>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>
//               <div className={`${(collapse ? pop : true) ? "opacity-0 h-0" : "opacity-100"} ${role == "Staff" ? "!hidden" : ""} transition-all delay-100 ease-in-out duration-200 p-4 [&_*]:!text-white`}>
//                 <div className="flex justify-between mb-2">
//                   <Flex align="center" gap={7}>
//                     <Icon icon="hugeicons:money-03" />
//                     <p className="text-sm">Saldo</p>
//                   </Flex>
//                   {/* <p className="text-sm ">Rp.{(eventData?.total_price_sell || 0).toLocaleString("id-ID")}</p> */}
//                   <p className="text-sm ">Rp.{(saldoData?.total_saldo || 0).toLocaleString("id-ID")}</p>
//                 </div>
//                 <div className="flex justify-between">
//                   <Flex align="center" gap={7}>
//                     {/* <Icon icon="ph:money-wavy" />
//                     <p className="text-sm">Kredit</p> */}
//                   </Flex>
//                   {/* <p className="text-sm ">Rp.0</p> */}
//                 </div>
//                 <div className="items-center">
//                   <Link href={"/dashboard/withdraw"}>
//                     <button
//                       className="w-full bg-[#1b3a6a] text-white py-2 rounded-md mt-3 text-xs"
//                       onClick={() => setIsPop(!pop)} // Menutup kolaps ketika tombol Detail diklik
//                     >
//                       Detail
//                     </button>
//                   </Link>
//                 </div>
//               </div>
//             </li>

//             <>
//               {filteredSidebarData.map((el) => (
//                 <Tooltip label={el.name} position="right" bg="white" c="gray.8" className={`shadow-lg ${collapse ? "!opacity-0" : ""}`} key={el.id}>
//                   <li key={el.id} className={`${router.pathname === el.link ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px]  text-primary-light-200"} list-none transition-transform-colors`}>
//                     {el.link ? (
//                       <Link href={el.link} className="" onClick={handleItemClick}>
//                         <div className="flex px-5 items-center hover:bg-[#1b3a6a] py-3">
//                           <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
//                           {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{el.name}</p>}
//                         </div>
//                       </Link>
//                     ) : (
//                       <div
//                         onClick={() => {
//                           toggleSubmenu(el.id);
//                           setCollapse(true);
//                         }}
//                         className="cursor-pointer"
//                       >
//                         <div className="flex px-5 items-center justify-between hover:bg-[#1b3a6a] py-3">
//                           <div className="flex items-center">
//                             <div className="w-5 h-5 flex justify-center items-center">
//                               <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
//                             </div>
//                             {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{el.name}</p>}
//                           </div>
//                           {el.submenu && visible && (
//                             <button>
//                               <FontAwesomeIcon icon={faChevronLeft} className={`${openMenu[el.id] ? "-rotate-90" : ""} transition-transform`} />
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     )}
//                     {el.submenu && (
//                       <ul className={`${openMenu[el.id] && visible ? "max-h-80" : "max-h-0"} ml-[10px] transition-max-height duration-150 ease-in-out`}>
//                         {el.submenu
//                           .filter((subEl) => subEl.role === role)
//                           .map((subEl, i) => (
//                             <li
//                               key={i}
//                               className={`list-none ${openMenu[el.id] && visible ? "visible opacity-100" : "invisible opacity-0"} ${
//                                 router.pathname === subEl.link ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px] hover:bg-[#1b3a6a] text-primary-light-200"
//                               } py-3 transition-transform-colors-opacity`}
//                             >
//                               <Link href={subEl.link ?? "#"} onClick={handleItemClick}>
//                                 <div className="flex px-5 items-center">
//                                   <div className="w-5 h-5 flex justify-center items-center">
//                                     {subEl.iconify ? <Icon icon={subEl.iconify ?? ""} className={`h-5 w-5 text-white`} /> : subEl.icon && <FontAwesomeIcon icon={subEl.icon} className="w-5 h-5" />}
//                                   </div>
//                                   {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity`}>{subEl.name}</p>}
//                                 </div>
//                               </Link>
//                             </li>
//                           ))}
//                       </ul>
//                     )}
//                   </li>
//                 </Tooltip>
//               ))}
//             </>
//           </ul>
//           <button onClick={() => setCollapse(!collapse)} className="sticky bottom-0 pl-[3px] bg-[#031f4d] hover:bg-[#1b3a6a] text-primary-light-200 py-4 text-sm transition-transform-colors w-full">
//             <div className="flex items-center justify-center px-5">
//               {visible && <p className={`${collapse ? "w-full" : "w-0 hidden"} overflow-hidden transition-all delay-700`}>Persingkat Menu </p>}
//               <FontAwesomeIcon icon={faChevronLeft} className={`${collapse ? "rotate-0" : "rotate-180"} transition-all ease-in-out`} />
//             </div>
//           </button>
//         </nav>
//         <div className="w-full overflow-x-hidden">
//           <div className={`transition-all ease-in-out delay-150 overflow-y-auto max-h-[100vh] max-w-[100%]`}>
//             <div className="pr-6 py-3 border border-x-0 border-t-0 border-primary-light-200 text-dark flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <Burgers isOpen={collapse} setIsOpen={setCollapse} />
//                 {/* <h3>
//                                     {route === '/dashboard'
//                                         ? 'Dashboard'
//                                         : route === '/dashboard/my-ticket'
//                                         ? 'Tiket Saya'
//                                         : route === '/dashboard/profile'
//                                         ? 'Informasi Dasar'
//                                         : route === '/dashboard/legal'
//                                         ? 'Informasi Legal'
//                                         : route === '/dashboard/bank'
//                                         ? 'Informasi Legal'
//                                         : route === '/dashboard/bank'
//                                         ? 'Rekening'
//                                         : route === '/dashboard/vacancy'
//                                         ? 'Lowongan'
//                                         : route === '/dashboard/my-event/checkin'
//                                         ? 'Check In Event'
//                                         : route === '/dashboard/my-event'
//                                         ? 'Event Saya'
//                                         : route === '/dashboard/chat'
//                                         ? 'Pesan'
//                                         : ''}
//                                 </h3> */}
//               </div>
//               <div className="!overflow-x-hidden flex-grow">
//                 <Flex gap={8} align="center" justify="end">
//                   <Fade isShowing={showNotifications}>
//                     <div
//                       className={`absolute right-10 top-10 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg  ${showNotifications ? "opacity-100" : "opacity-0"}`}
//                       role="menu"
//                       aria-orientation="vertical"
//                       aria-labelledby="user-menu-button"
//                       tabIndex={-1}
//                     >
//                       {hasNotification ? (
//                         <>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark" role="menuitem" tabIndex={-1} id="user-menu-item-0">
//                             Your Profile
//                           </Link>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark" role="menuitem" tabIndex={-1} id="user-menu-item-1">
//                             Settings
//                           </Link>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark" role="menuitem" tabIndex={-1} id="user-menu-item-2">
//                             Sign out
//                           </Link>
//                         </>
//                       ) : (
//                         <div className="p-3">
//                           <p className="text-dark text-sm">Belum ada notifikasi</p>
//                         </div>
//                       )}
//                     </div>
//                   </Fade>
//                   <button type="button" className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200" onClick={() => router.push("/")}>
//                     <FontAwesomeIcon icon={faHome} />
//                   </button>
//                   <button type="button" className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200" onClick={() => setShowNotifications(!showNotifications)}>
//                     <FontAwesomeIcon icon={showNotifications ? Bell : faBell} />
//                   </button>
//                   {role === "Creator" && route !== "/dashboard/my-event/[slug]" ? (
//                     <Button label="Buat Event" color="secondary" onClick={() => router.push("/create-event")} />
//                   ) : (
//                     role === "Creator" && (
//                       <>
//                         <Button label="Edit" color="secondary" onClick={() => router.push(`/edit-event/${params.slug}`)} startIcon={faEdit} />
//                         <Button color="primary" startIcon={faEye} className="mr-0" onClick={() => router.push(`/event/${params.slug}`)} />
//                       </>
//                     )
//                   )}
//                   <div>
//                     <div className="bg-white rounded-full px-2 py-1.5 w-20 border border-primary-light-200">
//                       <button
//                         type="button"
//                         className="w-full relative flex max-w-xs items-center rounded-full text-sm justify-around"
//                         id="user-menu-button"
//                         aria-expanded="false"
//                         aria-haspopup="true"
//                         onClick={() => setShowUserMenu(!showUserMenu)}
//                       >
//                         <FontAwesomeIcon icon={faBars} className="text-primary-base" />
//                         <Image className="h-6 w-6 rounded-full border border-primary-light-200" src={Avatar} alt="" />
//                       </button>
//                     </div>
//                     <Fade isShowing={showUserMenu}>
//                       <div
//                         ref={outsideClickMenu}
//                         className={`absolute right-2 z-10 mt-5 w-48 origin-top-right divide-y divide-primary-light-200 rounded-md bg-white shadow-lg transition-opacity duration-200 ${showUserMenu ? "opacity-100" : "opacity-0"}`}
//                         role="menu"
//                         aria-orientation="vertical"
//                         aria-labelledby="user-menu-button"
//                         tabIndex={-1}
//                       >
//                         <Stack px={15} py={10} gap={5}>
//                           <Text size="sm" c="gray.8" fw={600}>
//                             Hi, {users?.name}
//                           </Text>
//                           <Text size="xs" c="gray" mt={-3}>
//                             {users?.email}
//                           </Text>
//                         </Stack>
//                         {hasCreator && (
//                           <button
//                             className="px-4 pb-2 pt-3 text-xs text-dark w-full flex justify-start hover:bg-primary-light rounded-t-md"
//                             role="menuitem"
//                             onClick={() => {
//                               setShowUserMenu(!showUserMenu);
//                               role === "Creator" ? setRole("Pembeli") : setRole("Creator");
//                               role === "Creator" ? router.push("/dashboard/user") : router.push("/dashboard");
//                               role === "Creator" ? Cookies.set("hasCreator", "false") : Cookies.set("hasCreator", "true");
//                               role === "Creator"
//                                 ? toast.success("Beralih ke dashboard pembeli", {
//                                     autoClose: 2000,
//                                     hideProgressBar: true,
//                                   })
//                                 : toast.success("Beralih ke dashboard creator", {
//                                     autoClose: 2000,
//                                     hideProgressBar: true,
//                                   });
//                             }}
//                             tabIndex={-1}
//                             id="user-menu-item-0"
//                           >
//                             <FontAwesomeIcon icon={faSquareArrowUpRight} className="mr-2" />
//                             Beralih ke {role === "Creator" ? "Pembeli" : "Creator"}
//                           </button>
//                         )}

//                         {!["Staff", "Admin"].includes(role ?? "") && (
//                           <>
//                             <Link href="/dashboard/my-ticket" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1} id="user-menu-item-0">
//                               <FontAwesomeIcon icon={faCalendarDays} className="mr-2" />
//                               Transaksi
//                             </Link>

//                             <Link href="/dashboard/bookmark" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1} id="user-menu-item-0">
//                               <FontAwesomeIcon icon={faBookmark} className="mr-2" />
//                               Bookmark
//                             </Link>
//                           </>
//                         )}

//                         <button className="block px-4 pt-2 pb-3 w-full text-start text-xs text-dark hover:bg-primary-light rounded-b-md" role="menuitem" tabIndex={-1} onClick={handleLogout} id="user-menu-item-2">
//                           <FontAwesomeIcon icon={faRightFromBracket} className="mr-2" />
//                           Keluar
//                         </button>
//                       </div>
//                     </Fade>
//                   </div>
//                 </Flex>
//               </div>
//             </div>
//             <div className="max-w-[100vw] overflow-x-hidden">{children}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SidebarComponent;

// import React, { ReactNode, useEffect, useState } from "react";
// import Link from "next/link";
// import Logo from "../../assets/images/logo-creator-white.png";
// import LogoSquare from "../../assets/images/logosquare.png";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import useLoggedUser from "@/utils/useLoggedUser";
// import {
//   faChevronCircleDown,
//   faBell as Bell,
//   faTicket,
//   faBars,
//   faHome,
//   faBriefcase,
//   faGift,
//   faStar,
//   faLocationDot,
//   faBuildingColumns,
//   faChevronLeft,
//   faEye,
//   faRightFromBracket,
//   faSquareArrowUpRight,
//   faEdit,
// } from "@fortawesome/free-solid-svg-icons";
// import Cookies from "js-cookie";
// import { faBell, faFileLines, faIdBadge, faCalendar, faCalendarDays, faBookmark, faMessage, IconDefinition } from "@fortawesome/free-regular-svg-icons";
// import { UserProps } from "@/utils/globalInterface";
// import { toast } from "react-toastify";
// import { useRouter } from "next/router";
// import Fade from "../Transition";
// import Avatar from "../../assets/images/avatar.jpg";
// import Image from "next/image";
// import Button from "../Button";
// import Burgers from "../Burgers";
// import { useParams } from "next/navigation";
// import config from "@/Config";
// import axios from "axios";
// import { useClickOutside } from "@mantine/hooks";
// import { Flex, Stack, Text, Tooltip } from "@mantine/core";
// import { Icon } from "@iconify/react/dist/iconify.js";

// type SidebarItem = {
//   id: number;
//   name: string;
//   icon?: IconDefinition;
//   iconify?: string;
//   link?: string;
//   role: UserProps["role"];
//   submenu?: Omit<SidebarItem, "submenu">[];
//   moduleKey?: string; // lowered module key to match has_module.module_name (normalized to lowercase)
//   moduleId?: number;
// };

// const profileData: SidebarItem["submenu"] = [
//   {
//     id: 1,
//     name: "Profile Saya",
//     icon: faIdBadge,
//     link: "/dashboard/profile",
//     role: "Pembeli",
//     moduleKey: "profile",
//   },
//   {
//     id: 2,
//     name: "Profile Creator",
//     icon: faIdBadge,
//     link: "/dashboard/profile",
//     role: "Creator",
//     moduleKey: "profile",
//   },
//   {
//     id: 3,
//     name: "Alamat Saya",
//     icon: faLocationDot,
//     link: "/dashboard/profile/address",
//     role: "Pembeli",
//     moduleKey: "profile",
//   },
//   {
//     id: 4,
//     name: "Alamat Saya",
//     icon: faLocationDot,
//     link: "/dashboard/profile/address",
//     role: "Creator",
//     moduleKey: "profile",
//   },
//   {
//     id: 5,
//     name: "Informasi Legal",
//     icon: faFileLines,
//     link: "/dashboard/legal",
//     role: "Creator",
//     moduleKey: "legal",
//   },
//   {
//     id: 6,
//     name: "Rekening Saya",
//     icon: faBuildingColumns,
//     link: "/dashboard/bank",
//     role: "Creator",
//     moduleKey: "bank",
//   },
// ];

// const sidebarData: SidebarItem[] = [
//   // Dashboard (no moduleKey -> always visible for the role)
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Creator", moduleKey: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Staff", moduleKey: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard/user", role: "Pembeli", moduleKey: undefined },
//   { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard/admin", role: "Admin", moduleKey: undefined },

//   // Admin modules (these use moduleKey that maps to has_module.module_name)
//   { id: 10, name: "Event", iconify: "mdi:event-star", link: "/dashboard/admin/event", role: "Admin", moduleKey: "event" },
//   { id: 11, name: "Merchandise", icon: faGift, role: "Admin", link: "/dashboard/admin/merchandise", moduleKey: "merchandise" },
//   { id: 12, name: "Venue", icon: faLocationDot, role: "Admin", link: "/dashboard/admin/venue", moduleKey: "venue" },
//   { id: 13, name: "Lowongan", icon: faBriefcase, role: "Admin", link: "/dashboard/admin/vacancy", moduleKey: "lowongan" },
//   { id: 14, name: "Talenta", icon: faStar, role: "Admin", link: "/dashboard/admin/talenta", moduleKey: "talenta" },

//   // Pembeli
//   { id: 1, name: "Bookmark", link: "/dashboard/bookmark", role: "Pembeli", iconify: "material-symbols:bookmark", moduleKey: "bookmark" },
//   { id: 2, name: "Tiket Saya", icon: faTicket, link: "/dashboard/my-ticket", role: "Pembeli", moduleKey: "ticket" },

//   // Staff event with submenu
//   {
//     id: 30,
//     name: "Event",
//     iconify: "mdi:event-star",
//     role: "Staff",
//     submenu: [
//       { id: 1, name: "Event Saya", icon: faCalendar, link: "/dashboard/my-event", role: "Staff", moduleKey: "event" },
//       { id: 2, name: "Check In Event", iconify: "lets-icons:in", link: "/dashboard/my-event/checkin", role: "Staff", moduleKey: "event" },
//       { id: 3, name: "Report Event", iconify: "carbon:report", link: "/dashboard/my-event/report", role: "Staff", moduleKey: "event" },
//     ],
//     moduleKey: "event",
//   },

//   // Creator event with submenu
//   {
//     id: 31,
//     name: "Event",
//     iconify: "mdi:event-star",
//     role: "Creator",
//     submenu: [
//       { id: 1, name: "Event Saya", icon: faCalendar, link: "/dashboard/my-event", role: "Creator", moduleKey: "event" },
//       { id: 2, name: "Check In Event", iconify: "lets-icons:in", link: "/dashboard/my-event/checkin", role: "Creator", moduleKey: "event" },
//       { id: 3, name: "Report Event", iconify: "carbon:report", link: "/dashboard/my-event/report", role: "Creator", moduleKey: "event" },
//     ],
//     moduleKey: "event",
//   },

//   { id: 40, name: "Lowongan", icon: faBriefcase, link: "/dashboard/vacancy", role: "Creator", moduleKey: "lowongan" },
//   { id: 41, name: "Transaksi Lainnya", iconify: "icon-park-solid:transaction", link: "/dashboard/transaction", role: "Pembeli", moduleKey: "transaction" },
//   { id: 42, name: "Profile Talenta", icon: faStar, link: "/dashboard/talenta", role: "Pembeli", moduleKey: "talenta" },

//   {
//     id: 50,
//     name: "Merchandise",
//     icon: faGift,
//     role: "Creator",
//     submenu: [
//       { id: 1, name: "Kelola Merchandise", icon: faGift, link: "/dashboard/merch", role: "Creator", moduleKey: "merchandise" },
//       { id: 2, name: "Transaksi Merchandise", iconify: "icon-park-outline:transaction", link: "/dashboard/merch-transaction", role: "Creator", moduleKey: "merchandise" },
//       { id: 3, name: "POS Merchandise", iconify: "hugeicons:cashier", link: "/dashboard/merch-pos", role: "Creator", moduleKey: "merchandise" },
//     ],
//     moduleKey: "merchandise",
//   },

//   {
//     id: 60,
//     name: "Venue",
//     icon: faLocationDot,
//     role: "Creator",
//     submenu: [
//       { id: 1, name: "Kelola Venue", icon: faLocationDot, link: "/dashboard/venue", role: "Creator", moduleKey: "venue" },
//       { id: 2, name: "Transaksi Venue", iconify: "icon-park-outline:transaction", link: "/dashboard/venue-transaction", role: "Creator", moduleKey: "venue" },
//       { id: 3, name: "Buat Booking Venue", iconify: "fluent:form-48-regular", link: "/dashboard/venue-pos", role: "Creator", moduleKey: "venue" },
//     ],
//     moduleKey: "venue",
//   },

//   { id: 8, name: "Pesan", icon: faMessage, link: "/dashboard/chat", role: "Pembeli", moduleKey: "chat" },
//   { id: 8, name: "Pesan", icon: faMessage, link: "/dashboard/chat-creator", role: "Creator", moduleKey: "chat" },
//   { id: 9, name: "Account Saya", icon: faIdBadge, role: "Creator", submenu: profileData, moduleKey: "profile" },
//   { id: 9, name: "Account Saya", icon: faIdBadge, role: "Pembeli", submenu: profileData, moduleKey: "profile" },
// ];

// const SidebarComponent = ({ children }: { children: ReactNode }) => {
//   const router = useRouter();
//   const users = useLoggedUser();
//   const { route } = router;
//   const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
//   const [openMenu, setOpenMenu] = useState<{ [key: number]: boolean }>({});
//   const [userData, setUserData] = useState<UserProps | undefined>();
//   const [hasCreator, setHasCreator] = useState<boolean>(false);
//   const [pop, setIsPop] = useState<boolean>(true);
//   const [role, setRole] = useState<UserProps["role"]>("Pembeli");
//   const [showNotifications, setShowNotifications] = useState<boolean>(false);
//   const [hasNotification, setHasNotification] = useState<boolean>(false);
//   const [collapse, setCollapse] = useState<boolean>(false);
//   const params = useParams();
//   const [withdrawData, setWithdrawData] = useState<any[]>([]);
//   const [loading, setLoading] = useState<boolean>(false);

//   // --- permission related states ---
//   const [allowedModules, setAllowedModules] = useState<Set<string>>(new Set());
//   const [allowedModuleIds, setAllowedModuleIds] = useState<Set<number>>(new Set());
//   const [permissionsLoaded, setPermissionsLoaded] = useState<boolean>(false);

//   const outsideClick = useClickOutside(() => {
//     if (window?.innerWidth < 768) {
//       setCollapse(false);
//     }
//   });
//   const outsideClickMenu = useClickOutside(() => {
//     setShowUserMenu(false);
//   });

//   const getWithdrawData = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(`${config.wsUrl}api/withdraw`);
//       const result = response.data;
//       if (Array.isArray(result.data)) {
//         setWithdrawData(result.data);
//       } else {
//         setWithdrawData([]);
//       }
//     } catch (err) {
//       console.error("Error fetching withdraw data:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getWithdrawData();
//   }, []);

//   // ------------------------
//   // UPDATED fetchPermissions
//   // ------------------------
//   const fetchPermissions = async (userId?: number) => {
//     setPermissionsLoaded(false);

//     if (!userId) {
//       setAllowedModules(new Set());
//       setAllowedModuleIds(new Set());
//       setPermissionsLoaded(true);
//       return;
//     }

//     try {
//       // normalize base URL: remove trailing slashes and an existing "/api" suffix if present
//       const raw = String(config.wsUrl ?? "").trim();
//       const withoutTrailingSlash = raw.replace(/\/+$/, "");
//       const withoutApiSuffix = withoutTrailingSlash.replace(/\/api$/i, "");
//       const endpoint = `${withoutApiSuffix}/api/permissions?user_id=${encodeURIComponent(String(userId))}`;

//       // attach token from cookie if available
//       const token = Cookies.get("token");
//       const headers: any = {};
//       if (token) headers.Authorization = `Bearer ${token}`;

//       const resp = await axios.get(endpoint, { headers });

//       // normalize response: try resp.data.data -> resp.data
//       const perms = Array.isArray(resp.data?.data) ? resp.data.data : Array.isArray(resp.data) ? resp.data : [];

//       if (!Array.isArray(perms)) {
//         console.warn("permissions response is not array", perms);
//         setAllowedModules(new Set());
//         setAllowedModuleIds(new Set());
//         setPermissionsLoaded(true);
//         return;
//       }

//       const modules = new Set<string>();
//       const moduleIds = new Set<number>();

//       perms.forEach((p: any) => {
//         // p.has_module or p.module (common shape)
//         const hasModule = p?.has_module ?? p?.module ?? null;

//         if (hasModule) {
//           if (typeof hasModule.module_name === "string") {
//             modules.add(hasModule.module_name.trim().toLowerCase());
//           }
//           if (typeof hasModule.id === "number") {
//             moduleIds.add(hasModule.id);
//           } else if (typeof hasModule.module_id === "number") {
//             moduleIds.add(hasModule.module_id);
//           }
//         }

//         // fallback top-level fields
//         if (typeof p.module_name === "string") {
//           modules.add(p.module_name.trim().toLowerCase());
//         }
//         if (typeof p.module_id === "number") {
//           moduleIds.add(p.module_id);
//         }

//         // detect keys like module_event: { ... }
//         Object.keys(p).forEach((k) => {
//           if (k.startsWith("module_") && p[k]) {
//             const maybe = p[k];
//             if (typeof maybe?.module_name === "string") {
//               modules.add(maybe.module_name.trim().toLowerCase());
//             } else {
//               const guessed = k.replace(/^module_/, "");
//               if (guessed) modules.add(guessed.trim().toLowerCase());
//             }
//             if (typeof maybe?.id === "number") {
//               moduleIds.add(maybe.id);
//             }
//           }
//         });
//       });

//       setAllowedModules(modules);
//       setAllowedModuleIds(moduleIds);
//     } catch (err) {
//       console.error("Error fetching permissions:", err);
//       setAllowedModules(new Set());
//       setAllowedModuleIds(new Set());
//     } finally {
//       setPermissionsLoaded(true);
//     }
//   };

//   useEffect(() => {
//     if (users?.id) {
//       fetchPermissions(users.id);
//     } else {
//       // reset if no user
//       setAllowedModules(new Set());
//       setAllowedModuleIds(new Set());
//       setPermissionsLoaded(true);
//     }
//   }, [users?.id]);

//   const toggleSubmenu = (id: number) => {
//     setOpenMenu((prevState) => ({
//       ...prevState,
//       [id]: !prevState[id],
//     }));
//   };

//   useEffect(() => {
//     if (users) {
//       setUserData(users);
//       if (route === "/dashboard/user") {
//         if (!!users.has_creator) setHasCreator(true);
//         setRole("Pembeli");
//       } else {
//         if (!!users.has_creator || users?.role == "Staff") {
//           setHasCreator(true);
//         }
//         setRole(users?.role ?? "Pembeli");
//       }
//     }
//   }, [users, route]);

//   // helper: deny-by-default for items that have moduleKey
//   const isMenuAllowed = (item: SidebarItem) => {
//     if (!item.moduleKey) return true; // no moduleKey => public/generic menu

//     const normalized = String(item.moduleKey).trim().toLowerCase();

//     // DENY BY DEFAULT: if permissions not loaded yet -> hide protected menu until loaded
//     if (!permissionsLoaded) {
//       return false;
//     }

//     // allow Admin/Staff full access (optional; remove if you want strict permissions even for Admin)
//     if (["Admin", "Staff"].includes(role ?? "")) {
//       return true;
//     }

//     // allow by module name
//     if (allowedModules.has(normalized)) {
//       return true;
//     }

//     // allow by moduleId if item.moduleId present
//     if (typeof item.moduleId === "number" && allowedModuleIds.has(item.moduleId)) {
//       return true;
//     }

//     // if moduleKey itself is numeric string, try parse and match against ids
//     const parsed = Number(normalized);
//     if (!Number.isNaN(parsed) && parsed > 0 && allowedModuleIds.has(parsed)) {
//       return true;
//     }

//     // otherwise deny
//     return false;
//   };

//   const handleLogout = () => {
//     Cookies.remove("token", { path: "/" });
//     Cookies.remove("user_data", { path: "/" });
//     Cookies.remove("prevPath", { path: "/" });
//     Cookies.remove("ticketCount", { path: "/" });
//     if (route !== "/") {
//       router.push("/").then(() => window.location.reload());
//     } else {
//       window.location.reload();
//     }
//   };

//   const handleItemClick = () => {
//     setCollapse(false);
//   };

//   const [visible, setIsVisible] = useState<boolean>(false);

//   useEffect(() => {
//     let timeout: NodeJS.Timeout;
//     if (!collapse) {
//       timeout = setTimeout(() => {
//         setIsVisible(false);
//       }, 75);
//     } else {
//       timeout = setTimeout(() => {
//         setIsVisible(true);
//       }, 400);
//     }
//     return () => clearTimeout(timeout);
//   }, [collapse]);

//   return (
//     <div>
//       <div className="flex max-w-[100vw] !overflow-x-hidden">
//         <nav
//           ref={outsideClick}
//           className={`
//             fixed md:static shrink-0
//             flex flex-col
//             bg-primary-darker duration-300 left-0 h-[100vh]
//             overflow-y-hidden scrollbar-gutter transition-all ease-in-out delay-150 z-50
//             ${collapse ? "w-[280px]" : "w-0 md:w-[65px]"}
//           `}
//         >
//           <ul className={`w-full flex-grow overflow-x-hidden ${collapse ? "" : "overflow-y-hidden"}`}>
//             <li className={`${collapse ? "px-5 py-4" : "px-3 py-3"} bg-[#031f4d]`}>
//               <Link href="/" className="flex items-center justify-center">
//                 {collapse ? (
//                   <Image src={Logo} alt="Logo" className="w-1/2" />
//                 ) : (
//                   <Image src={LogoSquare} alt="Logo" className={` ${collapse ? "opacity-0" : "opacity-100 "} transition-all delay-300 ease-in-out w-[40px] h-[40px] object-contain`} />
//                 )}
//               </Link>
//             </li>

//             <li className="border border-[#1b3a6a] border-x-0 border-t-0 p-2 mb-3 mt-2">
//               <div className="flex items-center gap-3 px-3 [&_*]:!text-white w-full">
//                 <Image src={Avatar} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
//                 {visible && (
//                   <>
//                     <div className={`w-full ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `}>
//                       <p className="text-sm">{userData && (userData as any).has_creator ? (userData as any).has_creator?.name : userData?.name}</p>
//                       <p className="text-[10px] ">{role}</p>
//                     </div>
//                     <div>
//                       {hasCreator && role != "Staff" && (
//                         <button className={`bg-[#1b3a6a] w-8 h-8 rounded-md ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `} onClick={() => setIsPop(!pop)}>
//                           <FontAwesomeIcon icon={faChevronCircleDown} className={`${pop ? "rotate-0" : "rotate-180"}  ${collapse ? "opacity-100" : "opacity-0"} transition-transform delay-100 ease-in-out duration-200 text-white`} />
//                         </button>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>

//               <div className={`${(collapse ? pop : true) ? "opacity-0 h-0" : "opacity-100"} ${role == "Staff" ? "!hidden" : ""} transition-all delay-100 ease-in-out duration-200 p-4 [&_*]:!text-white`}>
//                 <div className="flex justify-between mb-2">
//                   <Flex align="center" gap={7}>
//                     <Icon icon="hugeicons:money-03" />
//                     <p className="text-sm">Saldo</p>
//                   </Flex>
//                   <p className="text-sm ">Rp.0</p>
//                 </div>
//                 <div className="flex justify-between">
//                   <Flex align="center" gap={7}>
//                     <Icon icon="ph:money-wavy" />
//                     <p className="text-sm">Kredit</p>
//                   </Flex>
//                   <p className="text-sm ">Rp.0</p>
//                 </div>
//                 <div className="items-center">
//                   <Link href={"/dashboard/withdraw"}>
//                     <button className="w-full bg-[#1b3a6a] text-white py-2 rounded-md mt-3 text-xs" onClick={() => setIsPop(!pop)}>
//                       Detail
//                     </button>
//                   </Link>
//                 </div>
//               </div>
//             </li>

//             <>
//               {sidebarData
//                 .filter((el) => el.role === role)
//                 .filter((el) => isMenuAllowed(el))
//                 .map((el) => (
//                   <Tooltip label={el.name} position="right" bg="white" c="gray.8" className={`shadow-lg ${collapse ? "!opacity-0" : ""}`} key={`${el.name}-${el.id}`}>
//                     <li key={`${el.name}-${el.id}`} className={`${router.pathname === el.link ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px]  text-primary-light-200"} list-none transition-transform-colors`}>
//                       {el.link ? (
//                         <Link href={el.link} className="" onClick={handleItemClick}>
//                           <div className="flex px-5 items-center hover:bg-[#1b3a6a] py-3">
//                             <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
//                             {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{el.name}</p>}
//                           </div>
//                         </Link>
//                       ) : (
//                         <div
//                           onClick={() => {
//                             toggleSubmenu(el.id);
//                             setCollapse(true);
//                           }}
//                           className="cursor-pointer"
//                         >
//                           <div className="flex px-5 items-center justify-between hover:bg-[#1b3a6a] py-3">
//                             <div className="flex items-center">
//                               <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
//                               {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{el.name}</p>}
//                             </div>
//                             {el.submenu && visible && (
//                               <button>
//                                 <FontAwesomeIcon icon={faChevronLeft} className={`${openMenu[el.id] ? "-rotate-90" : ""} transition-transform`} />
//                               </button>
//                             )}
//                           </div>
//                         </div>
//                       )}
//                       {el.submenu && (
//                         <ul className={`${openMenu[el.id] && visible ? "max-h-80" : "max-h-0"} ml-[10px] transition-max-height duration-150 ease-in-out`}>
//                           {el.submenu
//                             .filter((subEl) => subEl.role === role)
//                             .filter((subEl) => {
//                               // submenu may inherit moduleKey from parent if missing
//                               const key = subEl.moduleKey ?? el.moduleKey ?? undefined;
//                               return isMenuAllowed({ ...subEl, moduleKey: key } as SidebarItem);
//                             })
//                             .map((subEl, i) => (
//                               <li
//                                 key={`${subEl.name}-${i}`}
//                                 className={`list-none ${openMenu[el.id] && visible ? "visible opacity-100" : "invisible opacity-0"} ${
//                                   router.pathname === subEl.link ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px] hover:bg-[#1b3a6a] text-primary-light-200"
//                                 } py-3 transition-transform-colors-opacity`}
//                               >
//                                 <Link href={subEl.link ?? "#"} onClick={handleItemClick}>
//                                   <div className="flex px-5 items-center">
//                                     <div className="w-5 h-5 flex justify-center items-center">
//                                       {subEl.iconify ? <Icon icon={subEl.iconify ?? ""} className={`h-5 w-5 text-white`} /> : subEl.icon && <FontAwesomeIcon icon={subEl.icon} className="w-5 h-5" />}
//                                     </div>
//                                     {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity`}>{subEl.name}</p>}
//                                   </div>
//                                 </Link>
//                               </li>
//                             ))}
//                         </ul>
//                       )}
//                     </li>
//                   </Tooltip>
//                 ))}
//             </>
//           </ul>

//           <button onClick={() => setCollapse(!collapse)} className="sticky bottom-0 pl-[3px] bg-[#031f4d] hover:bg-[#1b3a6a] text-primary-light-200 py-4 text-sm transition-transform-colors w-full">
//             <div className="flex items-center justify-center px-5">
//               {visible && <p className={`${collapse ? "w-full" : "w-0 hidden"} overflow-hidden transition-all delay-700`}>Persingkat Menu </p>}
//               <FontAwesomeIcon icon={faChevronLeft} className={`${collapse ? "rotate-0" : "rotate-180"} transition-all ease-in-out`} />
//             </div>
//           </button>
//         </nav>

//         <div className="w-full overflow-x-hidden">
//           <div className={`transition-all ease-in-out delay-150 overflow-y-auto max-h-[100vh] max-w-[100%]`}>
//             <div className="pr-6 py-3 border border-x-0 border-t-0 border-primary-light-200 text-dark flex items-center justify-between">
//               <div className="flex items-center gap-3">
//                 <Burgers isOpen={collapse} setIsOpen={setCollapse} />
//               </div>

//               <div className="!overflow-x-hidden flex-grow">
//                 <Flex gap={8} align="center" justify="end">
//                   <Fade isShowing={showNotifications}>
//                     <div
//                       className={`absolute right-10 top-10 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg  ${showNotifications ? "opacity-100" : "opacity-0"}`}
//                       role="menu"
//                       aria-orientation="vertical"
//                       aria-labelledby="user-menu-button"
//                       tabIndex={-1}
//                     >
//                       {hasNotification ? (
//                         <>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark">
//                             Your Profile
//                           </Link>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark">
//                             Settings
//                           </Link>
//                           <Link href="#" className="block px-4 py-2 text-sm text-dark">
//                             Sign out
//                           </Link>
//                         </>
//                       ) : (
//                         <div className="p-3">
//                           <p className="text-dark text-sm">Belum ada notifikasi</p>
//                         </div>
//                       )}
//                     </div>
//                   </Fade>

//                   <button type="button" className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200" onClick={() => router.push("/")}>
//                     <FontAwesomeIcon icon={faHome} />
//                   </button>
//                   <button type="button" className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200" onClick={() => setShowNotifications(!showNotifications)}>
//                     <FontAwesomeIcon icon={showNotifications ? Bell : faBell} />
//                   </button>

//                   {role === "Creator" && route !== "/dashboard/my-event/[slug]" ? (
//                     <Button label="Buat Event" color="secondary" onClick={() => router.push("/create-event")} />
//                   ) : (
//                     role === "Creator" && (
//                       <>
//                         <Button label="Edit" color="secondary" onClick={() => router.push(`/edit-event/${params.slug}`)} startIcon={faEdit} />
//                         <Button color="primary" startIcon={faEye} className="mr-0" onClick={() => router.push(`/event/${params.slug}`)} />
//                       </>
//                     )
//                   )}

//                   <div>
//                     <div className="bg-white rounded-full px-2 py-1.5 w-20 border border-primary-light-200">
//                       <button
//                         type="button"
//                         className="w-full relative flex max-w-xs items-center rounded-full text-sm justify-around"
//                         id="user-menu-button"
//                         aria-expanded="false"
//                         aria-haspopup="true"
//                         onClick={() => setShowUserMenu(!showUserMenu)}
//                       >
//                         <FontAwesomeIcon icon={faBars} className="text-primary-base" />
//                         <Image className="h-6 w-6 rounded-full border border-primary-light-200" src={Avatar} alt="" />
//                       </button>
//                     </div>

//                     <Fade isShowing={showUserMenu}>
//                       <div
//                         ref={outsideClickMenu}
//                         className={`absolute right-2 z-10 mt-5 w-48 origin-top-right divide-y divide-primary-light-200 rounded-md bg-white shadow-lg transition-opacity duration-200 ${showUserMenu ? "opacity-100" : "opacity-0"}`}
//                         role="menu"
//                         aria-orientation="vertical"
//                         aria-labelledby="user-menu-button"
//                         tabIndex={-1}
//                       >
//                         <Stack px={15} py={10} gap={5}>
//                           <Text size="sm" c="gray.8" fw={600}>
//                             Hi, {users?.name}
//                           </Text>
//                           <Text size="xs" c="gray" mt={-3}>
//                             {users?.email}
//                           </Text>
//                         </Stack>

//                         {hasCreator && (
//                           <button
//                             className="px-4 pb-2 pt-3 text-xs text-dark w-full flex justify-start hover:bg-primary-light rounded-t-md"
//                             role="menuitem"
//                             onClick={() => {
//                               setShowUserMenu(!showUserMenu);
//                               role === "Creator" ? setRole("Pembeli") : setRole("Creator");
//                               role === "Creator" ? router.push("/dashboard/user") : router.push("/dashboard");
//                               role === "Creator" ? Cookies.set("hasCreator", "false") : Cookies.set("hasCreator", "true");
//                               role === "Creator" ? toast.success("Beralih ke dashboard pembeli", { autoClose: 2000, hideProgressBar: true }) : toast.success("Beralih ke dashboard creator", { autoClose: 2000, hideProgressBar: true });
//                             }}
//                             tabIndex={-1}
//                             id="user-menu-item-0"
//                           >
//                             <FontAwesomeIcon icon={faSquareArrowUpRight} className="mr-2" />
//                             Beralih ke {role === "Creator" ? "Pembeli" : "Creator"}
//                           </button>
//                         )}

//                         {/* {!["Staff", "Admin"].includes(role ?? "") && (
//                           <>
//                             <Link href="/dashboard/my-ticket" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1}>
//                               <FontAwesomeIcon icon={faCalendarDays} className="mr-2" />
//                               Transaksi
//                             </Link>

//                             <Link href="/dashboard/bookmark" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1}>
//                               <FontAwesomeIcon icon={faBookmark} className="mr-2" />
//                               Bookmark
//                             </Link>
//                           </>
//                         )} */}
//                         {role === "Pembeli" && (
//                           <>
//                             <Link href="/dashboard/my-ticket" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1}>
//                               <FontAwesomeIcon icon={faCalendarDays} className="mr-2" />
//                               Transaksi
//                             </Link>

//                             <Link href="/dashboard/bookmark" className="block px-4 pb-2 pt-3 text-xs text-dark hover:bg-primary-light rounded-t-md" role="menuitem" tabIndex={-1}>
//                               <FontAwesomeIcon icon={faBookmark} className="mr-2" />
//                               Bookmark
//                             </Link>
//                           </>
//                         )}

//                         <button className="block px-4 pt-2 pb-3 w-full text-start text-xs text-dark hover:bg-primary-light rounded-b-md" role="menuitem" tabIndex={-1} onClick={handleLogout}>
//                           <FontAwesomeIcon icon={faRightFromBracket} className="mr-2" />
//                           Keluar
//                         </button>
//                       </div>
//                     </Fade>
//                   </div>
//                 </Flex>
//               </div>
//             </div>

//             <div className="max-w-[100vw] overflow-x-hidden">{children}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SidebarComponent;

import React, { ReactNode, useCallback, useEffect, useRef, useState, useMemo, createContext, useContext } from "react";
import Link from "next/link";
import Logo from "../../assets/images/logo-creator-white.png";
import LogoSquare from "../../assets/images/logosquare.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useLoggedUser from "@/utils/useLoggedUser";
import {
  faChevronCircleDown,
  faBell as Bell,
  faTicket,
  faBars,
  faClose,
  faHome,
  faHouse,
  faBriefcase,
  faGift,
  faStar,
  faLocationDot,
  faBuildingColumns,
  faChevronLeft,
  faChevronRight,
  faUpload,
  faEye,
  faTruck,
  faTableColumns,
  faRightFromBracket,
  faBox,
  faDolly,
  faBlog,
  faBook,
  faListCheck,
  faPercent,
  faGlobe,
  faStore,
  faClock,
  faBus,
  faVanShuttle,
  faRoute,
  faCogs,
  faSliders,
  faKey,
  faWallet,
} from "@fortawesome/free-solid-svg-icons";
import Cookies from "js-cookie";
import { faBell, faFileLines, faIdBadge, faCalendar, faArrowAltCircleRight, faMap, faArrowAltCircleLeft, faEdit, faMessage, IconDefinition, faUser } from "@fortawesome/free-regular-svg-icons";
import { UserProps } from "@/utils/globalInterface";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import Fade from "../Transition";
import Avatar from "../../assets/images/avatar.jpg";
import Image from "next/image";
import Button from "../Button";
import Burgers from "../Burgers";
import { truncate } from "fs";
import { useParams } from "next/navigation";
import { Get } from "@/utils/REST";
import config from "@/Config";
import axios from "axios";
import { useClickOutside } from "@mantine/hooks";
import { ActionIcon, Flex, Menu, Stack, Text, Tooltip } from "@mantine/core";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import { isStaffCheckinUser, isKasirUser, getAllowedStaffLinks } from "@/utils/staffCheckin";

export const SidebarContext = createContext<{ collapse: boolean }>({ collapse: false });
export const useSidebar = () => useContext(SidebarContext);

interface SaldoData {
  status: boolean;
  creator_id?: number;
  total_event_transaction?: number;
  total_event_withdraw?: number;
  event_saldo?: number;
  total_order_product?: number;
  total_saldo?: number;
}

type SidebarData = {
  id: number;
  moduleId?: number;
  name: string;
  icon?: IconDefinition;
  iconify?: string;
  link?: string;
  role: UserProps["role"];
  submenu?: SidebarData;
  visible?: boolean; // ✅ Tambah ini
}[];

const profileData: SidebarData[number]["submenu"] = [
  {
    id: 2,
    name: "Akun Creator",
    icon: faIdBadge,
    link: "/dashboard/profile-creator",
    role: "Creator",
  },
  {
    id: 4,
    name: "Alamat Saya",
    icon: faMap,
    link: "/dashboard/profile/address",
    role: "Creator",
  },
  // {
  //   id: 5,
  //   name: "Informasi Legal",
  //   icon: faFileLines,
  //   link: "/dashboard/legal",
  //   role: "Creator",
  // },
  {
    id: 6,
    name: "Rekening Saya",
    icon: faBuildingColumns,
    link: "/dashboard/bank",
    role: "Creator",
  },
];

const sidebarData: SidebarData = [
  { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Creator", iconify: undefined },
  { id: 13, name: "Withdraw", icon: faWallet, role: "Creator", link: "/dashboard/withdraw" },
  { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard", role: "Staff", iconify: undefined },
  { id: 1, name: "Dashboard", icon: faHome, link: "/dashboard/admin", role: "Admin", iconify: undefined },
  { id: 1, name: "Event", iconify: "mdi:event-star", link: "/dashboard/admin/event", role: "Admin" },
  {
    id: 6,
    name: "Merchandise",
    icon: faGift,
    role: "Admin",
    submenu: [
      {
        id: 1,
        name: "Merchandise",
        icon: faGift,
        link: "/dashboard/admin/merchandise",
        role: "Admin",
      },
      {
        id: 2,
        name: "Suppliers",
        icon: faTruck,
        link: "/dashboard/admin/suppliers",
        role: "Admin",
      },
      {
        id: 3,
        name: "Tracking Update",
        icon: faMap,
        link: "/dashboard/admin/trackcheck",
        role: "Admin",
      },
      {
        id: 4,
        name: "Update Resi",
        icon: faIdBadge,
        link: "/dashboard/admin/resi",
        role: "Admin",
      },
    ],
  },
  { id: 6, name: "Venue", icon: faLocationDot, role: "Admin", link: "/dashboard/admin/venue" },
  { id: 6, name: "Slider", icon: faSliders, role: "Admin", link: "/dashboard/admin/slider" },
  { id: 6, name: "Site Settings", iconify: "ph:gear-duotone", role: "Admin", link: "/dashboard/admin/site-settings" },
  // { id: 6, name: "Lowongan", icon: faBriefcase, role: "Admin", link: "/dashboard/admin/vacancy" },
  // { id: 6, name: "Talenta", icon: faStar, role: "Admin", link: "/dashboard/admin/talenta" },
  {
    id: 6,
    name: "Kelola Role",
    icon: faUser,
    role: "Admin",
    submenu: [
      {
        id: 1,
        name: "User",
        icon: faUser,
        link: "/dashboard/admin/user",
        role: "Admin",
      },
      {
        id: 1,
        name: "Creator",
        icon: faUser,
        link: "/dashboard/admin/creator",
        role: "Admin",
      },
      {
        id: 1,
        name: "Permission",
        icon: faUser,
        link: "/dashboard/admin/permission",
        role: "Admin",
      },
      {
        id: 1,
        name: "Role",
        icon: faUser,
        link: "/dashboard/admin/role",
        role: "Admin",
      },
      {
        id: 1,
        name: "Module",
        icon: faUser,
        link: "/dashboard/admin/module",
        role: "Admin",
      },
      {
        id: 1,
        name: "Set Password",
        icon: faKey,
        link: "/dashboard/admin/set-password",
        role: "Admin",
      },
    ],
  },

  {
    id: 7,
    name: "Shuttle Ajaks",
    icon: faBus,
    role: "Admin",
    submenu: [
      {
        id: 1,
        name: "Create Event Shuttle",
        icon: faCalendar,
        link: "/dashboard/admin/create-shuttle",
        role: "Admin",
      },
      {
        id: 1,
        name: "List Bus",
        icon: faVanShuttle,
        link: "/dashboard/admin/bus",
        role: "Admin",
      },
      {
        id: 1,
        name: "List Route",
        icon: faRoute,
        link: "/dashboard/admin/routebus",
        role: "Admin",
      },
      {
        id: 1,
        name: "Report Penjualan",
        iconify: "carbon:report",
        link: "/dashboard/admin/shuttle-sales-report",
        role: "Admin",
      },
    ],
  },

  {
    id: 3,
    name: "Event",
    iconify: "mdi:event-star",
    role: "Staff",
    submenu: [
      {
        id: 1,
        name: "Event Saya",
        icon: faCalendar,
        link: "/dashboard/my-event",
        role: "Staff",
      },
      {
        id: 1,
        name: "Check In Event",
        iconify: "lets-icons:in",
        link: "/dashboard/my-event/checkin",
        role: "Staff",
      },

      {
        id: 1,
        name: "Report Event",
        iconify: "carbon:report",
        link: "/dashboard/my-event/report",
        role: "Staff",
      },
      {
        id: 1,
        name: "Ticket OTS",
        icon: faTicket,
        link: "/dashboard/my-event/ticket-ots",
        role: "Staff",
      },

    ],
  },
  {
    id: 6,
    name: "Produk",
    icon: faGift,
    role: "Staff",
    submenu: [
      {
        id: 3,
        name: "POS Produk",
        iconify: "hugeicons:cashier",
        link: "/dashboard/merch-pos",
        role: "Staff",
      },
    ],
  },
  {
    id: 3,
    // moduleId: 1,
    name: "Event",
    iconify: "mdi:event-star",
    role: "Creator",
    submenu: [
      {
        id: 1,
        name: "Event Saya",
        icon: faCalendar,
        link: "/dashboard/my-event",
        role: "Creator",
      },
      {
        id: 1,
        name: "Check In Event",
        iconify: "lets-icons:in",
        link: "/dashboard/my-event/checkin",
        role: "Creator",
      },
      {
        id: 1,
        name: "Check In Report",
        iconify: "carbon:document",
        link: "/dashboard/my-event/checkinreport",
        role: "Creator",
      },
      {
        id: 1,
        name: "Report Event",
        iconify: "carbon:report",
        link: "/dashboard/my-event/report",
        role: "Creator",
      },
      {
        id: 100,
        name: "Sales Report",
        iconify: "carbon:flag",
        role: "Creator",
        submenu: [
          {
            id: 101,
            name: "Full Report",
            iconify: "carbon:document",
            link: "/dashboard/my-event/seatreport",
            role: "Creator",
          },
          {
            id: 102,
            name: "Seatmap Report",
            iconify: "hugeicons:chair-01",
            link: "/dashboard/my-event/fullseatmap",
            role: "Creator",
          },
        ],
      },
      {
        id: 103,
        moduleId: 13,
        name: "Down Payment Report",
        iconify: "carbon:wallet",
        role: "Creator",
        submenu: [
          {
            id: 103,
            name: "Report Downpayment",
            iconify: "carbon:document",
            link: "/dashboard/my-event/dpreport",
            role: "Creator",
          },
          {
            id: 104,
            name: "Setup Downpayment",
            iconify: "hugeicons:chair-01",
            link: "/dashboard/my-event/setup-dpreport",
            role: "Creator",
          },
        ],
      },
      {
        id: 1,
        name: "Ticket OTS",
        icon: faTicket,
        link: "/dashboard/my-event/ticket-ots",
        role: "Creator",
      },
    ],
  },
  // { id: 4, name: "Lowongan", icon: faBriefcase, link: "/dashboard/vacancy", role: "Creator" },
  // { id: 20, name: "Transaksi Lainnya", iconify: "icon-park-solid:transaction", link: "/dashboard/transaction", role: "Pembeli" },
  // { id: 5, name: "Profile Talenta", icon: faStar, link: "/dashboard/talenta", role: "Pembeli" },
  {
    id: 1,
    moduleId: 9,
    name: "Crew Event",
    icon: faUser,
    link: "/dashboard/my-event/crew",
    role: "Creator",
  },
  {
    id: 1,
    moduleId: 10,
    name: "Voucher",
    icon: faPercent,
    link: "/dashboard/my-event/voucher",
    role: "Creator",
  },
  {
    id: 6,
    moduleId: 2,
    name: "Produk",
    icon: faGift,
    role: "Creator",
    submenu: [
      {
        id: 1,
        name: "Kelola Produk",
        icon: faGift,
        link: "/dashboard/merch",
        role: "Creator",
      },
      {
        id: 2,
        name: "Transaksi Produk",
        iconify: "icon-park-outline:transaction",
        link: "/dashboard/merch-transaction",
        role: "Creator",
      },
      {
        id: 3,
        name: "POS Produk",
        iconify: "hugeicons:cashier",
        role: "Creator",
        submenu: [
          {
            id: 301,
            name: "POS Produk",
            iconify: "hugeicons:cashier",
            link: "/dashboard/merch-pos",
            role: "Creator",
          },
          {
            id: 302,
            name: "Transaksi Manual",
            iconify: "solar:pen-bold",
            link: "/dashboard/merch-pos/manual",
            role: "Creator",
          },
        ],
      },
      {
        id: 4,
        name: "Pengambilan Produk",
        icon: faDolly,
        link: "/dashboard/merch-pickup",
        role: "Creator",
      },
      {
        id: 5,
        name: "Delivery",
        icon: faTruck,
        link: "/dashboard/delivery",
        role: "Creator",
      },
      {
        id: 103,
        name: "Stock Management ",
        icon: faBox,
        role: "Creator",
        submenu: [
          {
            id: 103,
            name: "Stock Movement by List",
            iconify: "solar:checklist-bold",
            link: "/dashboard/stockmanagement",
            role: "Creator",
          },
          {
            id: 104,
            name: "Update Stock By Scan",
            iconify: "lucide:scan",
            link: "/dashboard/stockmanagement/scanner",
            role: "Creator",
          },
          {
            id: 105,
            name: "Stock Report",
            iconify: "solar:box-bold",
            link: "/dashboard/stockmanagement/report",
            role: "Creator",
          },
        ],
      },
      {
        id: 7,
        name: "Store Location",
        icon: faStore,
        link: "/dashboard/storelocation",
        role: "Creator",
      },
      {
        id: 8,
        name: "Suppliers",
        iconify: "solar:shop-2-bold-duotone",
        link: "/dashboard/suppliers",
        role: "Creator",
      },
    ],
  },
  {
    id: 7,
    moduleId: 5,
    name: "Venue",
    icon: faLocationDot,
    role: "Creator",
    submenu: [
      {
        id: 1,
        name: "Kelola Venue",
        icon: faLocationDot,
        link: "/dashboard/venue",
        role: "Creator",
      },
      {
        id: 1,
        name: "Transaksi Venue",
        iconify: "icon-park-outline:transaction",
        link: "/dashboard/venue-transaction",
        role: "Creator",
      },
      {
        id: 1,
        name: "Buat Booking Venue",
        iconify: "fluent:form-48-regular",
        link: "/dashboard/venue-pos",
        role: "Creator",
      },
      {
        id: 1,
        name: "Venue Schedule",
        icon: faClock,
        link: "/dashboard/venue-schedule",
        role: "Creator",
      },
    ],
  },
  // {
  //   id: 11,
  //   // moduleId: 7,
  //   name: "Talenta",
  //   icon: faStar,
  //   role: "Creator",
  //   link: "/dashboard/talenta"
  // },
  {
    id: 11,
    moduleId: 4,
    name: "Talenta",
    icon: faStar,
    role: "Creator",
    submenu: [
      {
        id: 1,
        name: "Daftar Talenta",
        icon: faStar,
        link: "/dashboard/talenta",
        role: "Creator",
      },
      {
        id: 1,
        name: "Transaksi Talenta",
        iconify: "icon-park-outline:transaction",
        link: "/dashboard/talenta-transaction",
        role: "Creator",
      },
    ],
  },
  {
    id: 10,
    moduleId: 7,
    name: "Blog",
    icon: faBook,
    role: "Creator",
    link: "/dashboard/blog"
  },
  { id: 8, name: "Pesan", icon: faMessage, link: "/dashboard/chat-creator", role: "Creator", moduleId: 6 },
  { id: 9, name: "Account Saya", icon: faIdBadge, role: "Creator", submenu: profileData },
  { id: 11, name: "Project Management", icon: faListCheck, role: "Creator", link: "/dashboard/issuemanagement", moduleId: 14 },
  { id: 12, moduleId: 12, name: "Microsite Settings", icon: faCogs, role: "Creator", link: "/dashboard/microsite" },
  // { id: 12, name: "Website Management", icon: faGlobe, role: "Creator", link: "/dashboard" },
];

// Map nama label menu sidebar (hardcoded di sidebarData) ke key i18n
const menuLabelKeys: Record<string, string> = {
  "Dashboard": "menu.dashboard",
  "Event": "menu.event",
  "Merchandise": "menu.merchandise",
  "Tracking Update": "menu.trackingUpdate",
  "Update Resi": "menu.updateResi",
  "Venue": "menu.venue",
  "Slider": "menu.slider",
  "Kelola Role": "menu.manageRoles",
  "User": "menu.user",
  "Creator": "menu.creator",
  "Permission": "menu.permission",
  "Role": "menu.role",
  "Module": "menu.module",
  "Shuttle Ajaks": "menu.shuttleAjaks",
  "Create Event Shuttle": "menu.createEventShuttle",
  "List Bus": "menu.listBus",
  "List Route": "menu.listRoute",
  "Report Penjualan": "menu.salesReport",
  "Event Saya": "menu.myEvents",
  "Check In Event": "menu.checkInEvent",
  "Check In Report": "menu.checkInReport",
  "Report Event": "menu.reportEvent",
  "Sales Report": "menu.salesReport",
  "Full Report": "menu.fullReport",
  "Seatmap Report": "menu.seatmapReport",
  "Down Payment Report": "menu.downPaymentReport",
  "Report Downpayment": "menu.reportDownpayment",
  "Setup Downpayment": "menu.setupDownpayment",
  "Ticket OTS": "menu.ticketOTS",
  "Crew Event": "menu.crewEvent",
  "Voucher": "menu.voucher",
  "Produk": "menu.product",
  "Kelola Produk": "menu.manageProducts",
  "Transaksi Produk": "menu.productTransactions",
  "POS Produk": "menu.posProduct",
  "Transaksi Manual": "menu.manualTransaction",
  "Pengambilan Produk": "menu.productPickup",
  "Delivery": "menu.delivery",
  "Stock Management ": "menu.stockManagement",
  "Stock Movement by List": "menu.stockMovementList",
  "Update Stock By Scan": "menu.updateStockScan",
  "Stock Report": "menu.stockReport",
  "Store Location": "menu.storeLocation",
  "Kelola Venue": "menu.manageVenue",
  "Transaksi Venue": "menu.venueTransaction",
  "Buat Booking Venue": "menu.createVenueBooking",
  "Venue Schedule": "menu.venueSchedule",
  "Talenta": "menu.talenta",
  "Daftar Talenta": "menu.talentaList",
  "Transaksi Talenta": "menu.talentaTransaction",
  "Blog": "menu.blog",
  "Pesan": "menu.messages",
  "Account Saya": "menu.myAccount",
  "Akun Creator": "menu.creatorAccount",
  "Alamat Saya": "menu.myAddress",
  "Rekening Saya": "menu.myBankAccount",
  "Project Management": "menu.projectManagement",
  "Withdraw": "menu.withdraw",
  "Microsite Settings": "menu.micrositeSettings",
};

const translateMenuLabel = (name: string, t: (key: string) => string) => {
  const key = menuLabelKeys[name];
  return key ? t(key) : name;
};

const SidebarComponent = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const { slug } = router.query;
  const users = useLoggedUser();
  const { route } = router;
  const { t, i18n } = useTranslation();
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const [openMenu, setOpenMenu] = useState<{ [key: number]: boolean }>({});
  const [userData, setUserData] = useState<UserProps>();
  const [hasCreator, setHasCreator] = useState<boolean>(false);
  const [pop, setIsPop] = useState<boolean>(true);
  const [role, setRole] = useState<UserProps["role"]>("Pembeli");
  const [open, setOpen] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [hasNotification, setHasNotification] = useState<boolean>(false);
  const [collapse, setCollapse] = useState<boolean>(false);
  const current = Cookies.get("hasCreator");
  const params = useParams();
  const [withdrawData, setWithdrawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [user, setUser] = useState<any>(null);
  const [saldoData, setSaldoData] = useState<SaldoData | null>(null);
  const [hostname, setHostname] = useState<string>("");
  const loggedUser = useLoggedUser();

  useEffect(() => {
    const creatorId = loggedUser?.has_creator?.id;
    console.log("Creator ID:", creatorId);

    if (creatorId) {
      getSaldoData(creatorId);
    }
    if (typeof window !== "undefined") {
      setHostname(window.location.hostname);
    }
  }, [loggedUser]);

  const getSaldoData = async (creatorId: number) => {
    console.log("getSaldoData dipanggil"); // Debug: cek apakah function dijalankan
    setLoading(true);
    try {
      const token = Cookies.get("token") || process.env.NEXT_PUBLIC_AUTH_TOKEN;
      console.log("Token:", token ? "Ada" : "Tidak ada"); // Debug: cek token
      console.log("URL:", `${config.wsUrl}creator/${creatorId}/saldo`); // Debug: cek URL

      const response = await axios.get(`${config.wsUrl}creator/${creatorId}/saldo`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Response full:", response); // Debug: cek response lengkap
      console.log("Response status:", response.status); // Debug: cek status code

      if (response && response.data) {
        setSaldoData(response.data);
        console.log(response.data, "saldo data");
      }
    } catch (error) {
      console.error("Error fetching saldo data:", error);
      // Tambahan debug error
      if (axios.isAxiosError(error)) {
        console.error("Response error:", error.response?.data);
        console.error("Status code:", error.response?.status);
      }
    } finally {
      setLoading(false);
      console.log("Loading selesai"); // Debug: cek apakah finally dijalankan
    }
  };

  const outsideClick = useClickOutside(() => {
    if (window?.innerWidth < 768) {
      setCollapse(false);
    }
  });
  const outsideClickMenu = useClickOutside(() => {
    setShowUserMenu(false);
  });
  const prevPathnameRef = useRef(router.pathname);
  // Auto-close sidebar on route change (mobile + desktop safety net).
  // Pengecualian desktop: navigasi turun ke halaman anak di branch yang sama
  // (mis. /dashboard/my-event -> /dashboard/my-event/{slug}) tidak menutup sidebar,
  // submenu aktifnya tetap stay. Klik item sidebar sendiri tetap menutup via handleItemClick.
  useEffect(() => {
    const prevPathname = prevPathnameRef.current;
    const currentPathname = router.pathname;
    const isSameBranchDescent =
      !!prevPathname &&
      currentPathname !== prevPathname &&
      currentPathname.startsWith(`${prevPathname}/`);
    if (!(isSameBranchDescent && window.innerWidth >= 768)) {
      setCollapse(false);
    }
    prevPathnameRef.current = currentPathname;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- trigger tetap router.route; pathname dibaca sebagai nilai saat effect jalan
  }, [router.route]);
  useEffect(() => {
    const userDataCookie = Cookies.get("user_data");
    if (userDataCookie) {
      try {
        setUser(JSON.parse(userDataCookie));
      } catch (err) {
        console.error("Failed to parse user data:", err);
      }
    }
  }, []);

  // Label role khusus tampilan: Staff Checkin / Kasir tetap role "Staff"
  // untuk filtering menu, tapi labelnya tampil sesuai nama role ("Kasir", dsb).
  const roleLabel = useMemo(() => {
    const customName = users?.staffRoleNames?.[0]?.trim();
    if (isStaffCheckinUser(users) || isKasirUser(users)) {
      if (customName) return customName;
      if (isKasirUser(users)) return "Kasir";
      return "Staff Checkin";
    }
    return role;
  }, [users, role]);

  const hasMerchPermission = useMemo(() => {
    if (role === "Admin" || route.startsWith("/dashboard/admin")) return false;
    return !!users?.permissions?.some((p: any) => p.module_id === 2);
  }, [role, route, users]);

  const filteredSidebarData = useMemo(() => {
    console.log("🔄 Filtering menu with role:", role, "and user:", users?.name);

    // Aditif: Staff Checkin hanya lihat Check In Event; Kasir (role_id 9)
    // hanya lihat Ticket OTS + Merch POS. User dua role dapat gabungan.
    // Role utama tetap "Staff"; Dashboard disembunyikan. Alur lain tidak berubah.
    const isCheckinStaff = isStaffCheckinUser(users);
    const isKasir = isKasirUser(users);
    const allowedStaffLinks = getAllowedStaffLinks(users);
    return sidebarData.filter((el) => {
      // Role filtering
      if (el.role !== role) return false;

      if (isCheckinStaff || isKasir) {
        // Sembunyikan menu top-level ber-link (mis. Dashboard /dashboard).
        if (el.link) return allowedStaffLinks.includes(el.link);
        // Untuk parent ber-submenu, loloskan hanya jika memuat anak yang diizinkan.
        // Penyempitan anak dilakukan di render.
        if (el.submenu) {
          return el.submenu.some((subEl) => allowedStaffLinks.includes(subEl.link ?? ""));
        }
        return false;
      }

      // Module permission filtering (for Creators)
      if (role === "Creator" && el.moduleId) {
        // Chat Creator module (6) always visible
        if (el.moduleId === 6) return true;

        // Check other modules
        const hasPermission = users?.permissions?.some(
          (p) => p.module_id === el.moduleId
        );
        return !!hasPermission;
      }
      return true;
    });
  }, [role, users, hostname]);

  useEffect(() => {
    const userCookie = Cookies.get("user");
    const userDataCookie = Cookies.get("user_data");

    if (userCookie) {
      try {
        const parsed = JSON.parse(userCookie);
        setUser(parsed);
      } catch (err) {
        console.error("❌ Parse error:", err);
      }
    } else if (userDataCookie) {
      try {
        const parsed = JSON.parse(userDataCookie);
        setUser(parsed);
      } catch (err) {
        console.error("❌ Parse error:", err);
      }
    }
  }, [users, role]);

  const getWithdrawData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${config.wsUrl}withdraw`);
      const result = response.data;

      if (Array.isArray(result.data)) {
        console.log("Data withdraw:", result.data);
        setWithdrawData(result.data);
      } else {
        console.warn("Fetched data is not an array:", result);
        setWithdrawData([]);
      }
    } catch (err) {
      console.error("Error fetching withdraw data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWithdrawData();
  }, []);

  const toggleSubmenu = (id: number) => {
    setOpenMenu((prevState) => ({
      ...prevState,
      [id]: !prevState[id],
    }));
  };
  useEffect(() => {
    if (users) {
      console.log("DEBUG USER DATA:", users);
      setUserData(users);
      if (!!users.has_creator || users?.role == "Staff") {
        setHasCreator(true);
      }
      setRole(users?.role ?? "Pembeli");
    }
  }, [users]);

  // useEffect(() => {
  //     if (current === 'true' && hasCreator) {
  //         setRole(users?.role ?? 'Creator');
  //     } else {
  //         setRole('Pembeli');
  //     }
  // }, [current, hasCreator]);

  useEffect(() => {
    // if (route === '/dashboard/user') {
    //     setRole('Pembeli');
    // }
  }, [route]);

  const [visible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (!collapse) {
      timeout = setTimeout(() => {
        setIsVisible(false);
      }, 75);
    } else {
      timeout = setTimeout(() => {
        setIsVisible(true);
      }, 400);
    }

    return () => clearTimeout(timeout);
  }, [collapse]);

  const handleLogout = () => {
    Cookies.remove("token", { path: "/" });
    Cookies.remove("user_data", { path: "/" });
    Cookies.remove("prevPath", { path: "/" });
    Cookies.remove("ticketCount", { path: "/" });
    if (route !== "/") {
      router.push("/login").then(() => window.location.reload());
    } else {
      window.location.reload();
    }
  };

  const handleItemClick = () => {
    setCollapse(false);
  };

  // Menu Withdraw ikut aktif di halaman form turunannya (/dashboard/withdraw/form).
  // Item juga aktif di halaman detail dinamis anaknya (mis. link /dashboard/my-event
  // tetap aktif di route /dashboard/my-event/[slug]) — pola route dicek agar tidak
  // ikut aktif di halaman sibling statis (/dashboard/my-event/checkin bukan anak [slug]).
  const isMenuActive = useCallback(
    (link?: string) =>
      !!link &&
      (router.pathname === link ||
        (link === "/dashboard/withdraw" && router.pathname.startsWith("/dashboard/withdraw/")) ||
        router.route.startsWith(`${link}/[`)),
    [router.pathname, router.route]
  );

  // Cabang menu sedang aktif? (dipakai untuk highlight parent + stack submenu saat sidebar tertutup)
  const hasActiveDescendant = (item: SidebarData[number]): boolean =>
    isMenuActive(item.link) || !!item.submenu?.some((sub) => hasActiveDescendant(sub));

  // Filter submenu level 2 — logika yang sama persis dengan render expanded existing
  const isSubmenuItemVisible = (subEl: SidebarData[number]) => {
    if (subEl.role !== role) return false;
    // Aditif: Staff Checkin / Kasir hanya lihat anak yang diizinkan (gabungan bila dua role).
    if (isStaffCheckinUser(users) || isKasirUser(users)) return getAllowedStaffLinks(users).includes(subEl.link ?? "");
    if (role === "Creator" && subEl.moduleId) {
      return users?.permissions?.some((p) => p.module_id === subEl.moduleId);
    }
    return true;
  };

  const renderCollapsedIcon = (item: SidebarData[number], depth = 0) => (
    <div className={`${depth > 0 ? "w-4 h-4" : "w-5 h-5"} flex justify-center items-center shrink-0`}>
      {item.iconify ? (
        <Icon icon={item.iconify ?? ""} className={depth > 0 ? "h-4 w-4" : "h-5 w-5"} />
      ) : item.icon ? (
        <FontAwesomeIcon icon={item.icon} className={depth > 0 ? "w-4 h-4" : "w-5 h-5"} />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
      )}
    </div>
  );

  // Stack ikon submenu di bawah ikon parent saat sidebar tertutup (rail 65px, desktop saja).
  // Item yang sudah terfilter dari caller; anak level berikutnya difilter role seperti render expanded.
  const renderCollapsedStack = (items: SidebarData, depth: number): ReactNode => (
    <ul className={`list-none ${depth === 1 ? "ml-2 pl-2 border-l border-white/10" : depth > 1 ? "ml-1 pl-1 border-l border-white/10" : ""}`}>
      {items.map((item, i) => {
        const isActive = isMenuActive(item.link);
        const isAncestor = hasActiveDescendant(item);
        const rowClassName = `flex items-center justify-center py-2.5 ${depth > 0 ? "px-1" : "px-2"} rounded-md transition-colors ${isActive ? "bg-[#1b3a6a] text-white" : isAncestor ? "text-white bg-white/10" : "text-primary-light-200 hover:bg-[#1b3a6a] hover:text-white"}`;
        return (
          <li key={`${item.link ?? item.name}-${i}`} className="list-none">
            <Tooltip label={translateMenuLabel(item.name, t)} position="right" bg="white" c="gray.8" className="shadow-lg">
              {item.link ? (
                <Link href={item.link} onClick={handleItemClick} aria-label={translateMenuLabel(item.name, t)} className={rowClassName}>
                  {renderCollapsedIcon(item, depth)}
                </Link>
              ) : (
                <div
                  role="button"
                  aria-label={translateMenuLabel(item.name, t)}
                  onClick={() => {
                    toggleSubmenu(item.id);
                    setCollapse(true);
                  }}
                  className={`cursor-pointer ${rowClassName}`}
                >
                  {renderCollapsedIcon(item, depth)}
                </div>
              )}
            </Tooltip>
            {item.submenu &&
              isAncestor &&
              renderCollapsedStack(
                item.submenu.filter((ss) => ss.role === role),
                depth + 1
              )}
          </li>
        );
      })}
    </ul>
  );

  // Sinkronkan cabang submenu aktif setiap ganti halaman (termasuk landing langsung
  // di halaman /{slug}): ancestor item aktif dibuka. Merge saja, tidak menutup yang lain.
  useEffect(() => {
    const ancestorIds: number[] = [];
    const walk = (items: SidebarData, trail: number[]): boolean => {
      for (const item of items) {
        if (isMenuActive(item.link)) {
          ancestorIds.push(...trail);
          return true;
        }
        if (item.submenu && walk(item.submenu, [...trail, item.id])) return true;
      }
      return false;
    };
    walk(filteredSidebarData, []);
    if (ancestorIds.length > 0) {
      setOpenMenu((prev) => {
        const next = { ...prev };
        ancestorIds.forEach((id) => {
          next[id] = true;
        });
        return next;
      });
    }
  }, [isMenuActive, filteredSidebarData]);

  return (
    <SidebarContext.Provider value={{ collapse }}>
      <div>
        <div className="flex max-w-[100vw] !overflow-x-hidden">
          {/* Mobile floating burger — only visible on small screens when sidebar is hidden */}
          <button
            onClick={() => setCollapse(true)}
            aria-label="Open sidebar"
            className={`md:hidden fixed top-[14px] left-3 z-[1200] bg-transparent text-gray-700 p-1.5 rounded-md outline-none border-none transition-opacity duration-200 ${collapse ? "opacity-0 pointer-events-none" : "opacity-100"}`}
          >
            <FontAwesomeIcon icon={faBars} className="h-5 w-5" />
          </button>
          {/* Backdrop overlay when sidebar is open on mobile */}
          {collapse && (
            <div
              className="md:hidden fixed inset-0 bg-black/50 z-[1050]"
              onClick={() => setCollapse(false)}
              aria-hidden="true"
            />
          )}
          <nav
            ref={outsideClick}
            className={`
                        fixed md:relative shrink-0
                        flex flex-col
                        bg-primary-darker duration-300 left-0 h-[100vh]
                        overflow-y-auto transition-all ease-in-out delay-150 z-[1100]
                        ${collapse ? "w-[280px] scrollbar-gutter" : "w-0 md:w-[65px] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"}
                    `}
          >
            <ul className={`w-full flex-grow overflow-x-hidden overflow-y-auto ${!collapse ? "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden" : ""}`}>
              <li className={`relative ${collapse ? "px-5 py-4" : "px-3 py-3"} bg-[#031f4d]`}>
                <Link href="/dashboard" className="flex items-center justify-center">
                  {collapse ? (
                    <Image src={Logo} alt="Logo" className="w-1/2" />
                  ) : (
                    <Image src={LogoSquare} alt="Logo" className={` ${collapse ? "opacity-0" : "opacity-100 "} transition-all delay-300 ease-in-out w-[40px] h-[40px] object-contain`} />
                  )}
                </Link>
                {/* Mobile close button — only visible on small screens when sidebar is expanded */}
                {collapse && (
                  <button
                    onClick={() => setCollapse(false)}
                    aria-label="Close sidebar"
                    className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 text-white p-1.5 hover:bg-white/10 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faClose} className="h-4 w-4" />
                  </button>
                )}
              </li>
              <li className={`border border-[#1b3a6a] border-x-0 border-t-0 mb-3 mt-2 transition-[padding] duration-300 ease-in-out ${collapse ? "p-2" : "px-0 py-2"}`}>
                <div className={`flex items-center [&_*]:!text-white w-full transition-[padding,gap] duration-300 ease-in-out ${collapse ? "gap-3 px-3" : "gap-0 px-[14px]"}`}>
                  <Image src={users?.has_creator?.image_url || Avatar} alt="Avatar" width={36} height={36} className="w-9 h-9 min-w-9 min-h-9 shrink-0 aspect-square rounded-full object-cover" />
                  {visible && (
                    <>
                      <div className={`w-full ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `}>
                        <p className="text-sm">{userData && userData.has_creator ? userData.has_creator?.name || userData.has_creator?.name_event_organizer : userData?.name}</p>
                        <p className="text-[10px] ">{roleLabel}</p>
                      </div>
                      <div>
                        {hasCreator && role != "Staff" && (
                          <button className={`bg-[#1b3a6a] w-8 h-8 rounded-md ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity `} onClick={() => setIsPop(!pop)}>
                            <FontAwesomeIcon icon={faChevronCircleDown} className={`${pop ? "rotate-0" : "rotate-180"}  ${collapse ? "opacity-100" : "opacity-0"} transition-transform delay-100 ease-in-out duration-200 text-white`} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div className={`${(collapse ? pop : true) ? "opacity-0 h-0" : "opacity-100"} ${role == "Staff" ? "!hidden" : ""} transition-all delay-100 ease-in-out duration-200 p-4 [&_*]:!text-white`}>
                  <div className="flex justify-between mb-2">
                    <Flex align="center" gap={7}>
                      <Icon icon="hugeicons:money-03" />
                      <p className="text-sm">{t("dashboard.balance")}</p>
                    </Flex>
                    {/* <p className="text-sm ">Rp.{(eventData?.total_price_sell || 0).toLocaleString("id-ID")}</p> */}
                    <p className="text-sm ">Rp.{(saldoData?.total_saldo || 0).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="flex justify-between">
                    <Flex align="center" gap={7}>
                      {/* <Icon icon="ph:money-wavy" />
                    <p className="text-sm">Kredit</p> */}
                    </Flex>
                    {/* <p className="text-sm ">Rp.0</p> */}
                  </div>
                  <div className="items-center">
                    <Link href={"/dashboard/withdraw"}>
                      <button
                        className="w-full bg-[#1b3a6a] text-white py-2 rounded-md mt-3 text-xs"
                        onClick={() => setIsPop(!pop)} // Menutup kolaps ketika tombol Detail diklik
                      >
                        {t("dashboard.detail")}
                      </button>
                    </Link>
                  </div>
                </div>
              </li>

              <>
                {filteredSidebarData.map((el) => (
                  <Tooltip label={translateMenuLabel(el.name, t)} position="right" bg="white" c="gray.8" className={`shadow-lg ${collapse ? "!opacity-0" : ""}`} key={el.id}>
                    <li key={el.id} className={`${hasActiveDescendant(el) ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px]  text-primary-light-200"} list-none transition-transform-colors`}>
                      {el.link ? (
                        <Link href={el.link} className="" onClick={handleItemClick}>
                          <div className="flex px-5 items-center hover:bg-[#1b3a6a] py-3">
                            <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
                            {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{translateMenuLabel(el.name, t)}</p>}
                          </div>
                        </Link>
                      ) : (
                        <div
                          onClick={() => {
                            toggleSubmenu(el.id);
                            setCollapse(true);
                          }}
                          className="cursor-pointer"
                        >
                          <div className="flex px-5 items-center justify-between hover:bg-[#1b3a6a] py-3">
                            <div className="flex items-center">
                              <div className="w-5 h-5 flex justify-center items-center">
                                <div className="w-5 h-5 flex justify-center items-center">{el.iconify ? <Icon icon={el.iconify ?? ""} className={`h-5 w-5`} /> : el.icon && <FontAwesomeIcon icon={el.icon} className="w-5 h-5" />}</div>
                              </div>
                              {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 " : "opacity-0 "} transition-opacity delay-700`}>{translateMenuLabel(el.name, t)}</p>}
                            </div>
                            {el.submenu && visible && (
                              <button>
                                <FontAwesomeIcon icon={faChevronLeft} className={`${openMenu[el.id] ? "-rotate-90" : ""} transition-transform`} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                      {el.submenu && (
                        <ul className={`${openMenu[el.id] && visible ? "max-h-[1000px] mb-3" : "max-h-0"} ml-[10px] transition-all duration-300 ease-in-out overflow-hidden`}>
                          {el.submenu
                            .filter(isSubmenuItemVisible)
                            .map((subEl, i) => (
                              <li
                                key={i}
                                className={`list-none ${openMenu[el.id] && visible ? "visible opacity-100" : "invisible opacity-0"} ${isMenuActive(subEl.link) ? "bg-[#1b3a6a] border-l-3 border-white text-white" : "pl-[3px] hover:bg-[#1b3a6a] text-primary-light-200"
                                  } py-3 transition-transform-colors-opacity`}
                              >
                                {subEl.submenu ? (
                                  <>
                                    <div
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        toggleSubmenu(subEl.id);
                                      }}
                                      className="cursor-pointer flex px-5 items-center justify-between"
                                    >
                                      <div className="flex items-center min-w-0">
                                        <div className="w-5 h-5 flex justify-center items-center shrink-0">
                                          {subEl.iconify ? <Icon icon={subEl.iconify ?? ""} className={`h-5 w-5 text-white`} /> : subEl.icon && <FontAwesomeIcon icon={subEl.icon} className="w-5 h-5" />}
                                        </div>
                                        {visible && <p className={`text-sm ml-3 min-w-0 truncate ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity`}>{translateMenuLabel(subEl.name, t)}</p>}
                                      </div>
                                      {visible && (
                                        <FontAwesomeIcon
                                          icon={faChevronLeft}
                                          className={`${openMenu[subEl.id] ? "-rotate-90" : ""} transition-transform text-white text-[10px] shrink-0 ml-2`}
                                        />
                                      )}
                                    </div>
                                    <ul className={`${openMenu[subEl.id] && visible ? "max-h-[500px] mt-2 mb-2" : "max-h-0"} ml-3 pl-3 border-l border-white/10 transition-all duration-300 ease-in-out overflow-hidden`}>
                                      {subEl.submenu
                                        .filter((ss) => ss.role === role)
                                        .map((ss, j) => (
                                          <li key={j} className={`list-none py-2 ${isMenuActive(ss.link) ? "text-white" : "text-primary-light-200 hover:text-white"}`}>
                                            <Link href={ss.link ?? "#"} onClick={handleItemClick}>
                                              <Tooltip label={translateMenuLabel(ss.name, t)} position="right" bg="white" c="gray.8" className="shadow-lg">
                                                <div className="flex items-center gap-2 pr-3 min-w-0">
                                                  <div className="w-4 h-4 flex justify-center items-center opacity-80 shrink-0">
                                                    {ss.iconify ? <Icon icon={ss.iconify} className="h-4 w-4" /> : ss.icon && <FontAwesomeIcon icon={ss.icon} className="w-4 h-4" />}
                                                  </div>
                                                  {visible && <p className="text-[13px] font-medium min-w-0 truncate">{translateMenuLabel(ss.name, t)}</p>}
                                                </div>
                                              </Tooltip>
                                            </Link>
                                          </li>
                                        ))}
                                    </ul>
                                  </>
                                ) : (
                                  <Link href={subEl.link ?? "#"} onClick={handleItemClick}>
                                    <div className="flex px-5 items-center">
                                      <div className="w-5 h-5 flex justify-center items-center">
                                        {subEl.iconify ? <Icon icon={subEl.iconify ?? ""} className={`h-5 w-5 text-white`} /> : subEl.icon && <FontAwesomeIcon icon={subEl.icon} className="w-5 h-5" />}
                                      </div>
                                      {visible && <p className={`text-sm ml-3 ${collapse ? "opacity-100 delay-200" : "opacity-0 delay-75"} transition-opacity`}>{translateMenuLabel(subEl.name, t)}</p>}
                                    </div>
                                  </Link>
                                )}
                              </li>
                            ))}
                        </ul>
                      )}
                      {/* Sidebar tertutup: submenu dari cabang aktif tetap terlihat sebagai stack ikon di bawah parent */}
                      {!collapse && !visible && el.submenu && hasActiveDescendant(el) && (
                        <div className="hidden md:block px-2 pb-2">
                          {renderCollapsedStack(el.submenu.filter(isSubmenuItemVisible), 0)}
                        </div>
                      )}
                    </li>
                  </Tooltip>
                ))}
              </>
            </ul>
            <button onClick={() => setCollapse(!collapse)} className="sticky bottom-0 pl-[3px] bg-[#031f4d] hover:bg-[#1b3a6a] text-primary-light-200 py-4 text-sm transition-transform-colors w-full">
              <div className="flex items-center justify-center px-5">
                {visible && <p className={`${collapse ? "w-full" : "w-0 hidden"} overflow-hidden transition-all delay-700`}>{t("dashboard.collapseMenu")} </p>}
                <FontAwesomeIcon icon={faChevronLeft} className={`${collapse ? "rotate-0" : "rotate-180"} transition-all ease-in-out`} />
              </div>
            </button>
          </nav>
          <div className="min-w-0 flex-1 overflow-x-clip">
            <div className={`transition-all ease-in-out delay-150 overflow-y-auto max-h-[100vh] max-w-[100%]`}>
              <div className="pr-6 py-3 border border-x-0 border-t-0 border-primary-light-200 text-dark flex items-center justify-between">
                <div className="flex items-center gap-2 pl-12 md:pl-0">
                  <div className="hidden md:block">
                    <Burgers isOpen={collapse} setIsOpen={setCollapse} />
                  </div>
                  {hasMerchPermission && (
                    <Tooltip label="POS Merchandise" withArrow position="bottom">
                      <ActionIcon
                        variant="subtle"
                        color="blue"
                        size={38}
                        radius="md"
                        onClick={() => router.push("/dashboard/merch-pos")}
                        aria-label="POS Merchandise"
                      >
                        <Icon icon="hugeicons:cashier" className="text-2xl text-[#0B387C]" />
                      </ActionIcon>
                    </Tooltip>
                  )}
                  {/* <h3>
                                    {route === '/dashboard'
                                        ? 'Dashboard'
                                        : route === '/dashboard/my-ticket'
                                        ? 'Tiket Saya'
                                        : route === '/dashboard/profile'
                                        ? 'Informasi Dasar'
                                        : route === '/dashboard/legal'
                                        ? 'Informasi Legal'
                                        : route === '/dashboard/bank'
                                        ? 'Informasi Legal'
                                        : route === '/dashboard/bank'
                                        ? 'Rekening'
                                        : route === '/dashboard/vacancy'
                                        ? 'Lowongan'
                                        : route === '/dashboard/my-event/checkin'
                                        ? 'Check In Event'
                                        : route === '/dashboard/my-event'
                                        ? 'Event Saya'
                                        : route === '/dashboard/chat'
                                        ? 'Pesan'
                                        : ''}
                                </h3> */}
                </div>
                <div className="flex-grow">
                  <Flex gap={8} align="center" justify="end">
                    <Fade isShowing={showNotifications}>
                      <div
                        className={`absolute right-2 md:right-10 top-10 z-10 mt-2 w-72 md:w-80 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black/5 transition-opacity duration-200 ${showNotifications ? "opacity-100" : "opacity-0 pointer-events-none"}`}
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="user-menu-button"
                        tabIndex={-1}
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-light-grey">
                          <p className="text-sm font-semibold text-dark">{t("notification.title")}</p>
                          <button
                            type="button"
                            className="text-xs font-medium text-primary-base hover:text-primary-dark transition-colors"
                            onClick={() => setHasNotification(false)}
                          >
                            {t("notification.markAllRead")}
                          </button>
                        </div>

                        {/* Body */}
                        <div className="max-h-64 overflow-y-auto">
                          {hasNotification ? (
                            <div className="px-4 py-3 hover:bg-primary-light transition-colors cursor-pointer">
                              <p className="text-sm font-medium text-dark">Your Profile</p>
                              <p className="text-xs text-grey mt-0.5">Settings</p>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-2 px-4 py-8">
                              <div className="w-11 h-11 rounded-full bg-primary-light flex items-center justify-center">
                                <FontAwesomeIcon icon={faBell} className="text-primary-base text-base" />
                              </div>
                              <p className="text-xs text-grey text-center max-w-[200px]">{t("notification.emptyDesc")}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Fade>
                    <Menu offset={20} width="250px" radius={10} position="bottom-end">
                      <Menu.Target>
                        <button
                          type="button"
                          aria-label={t("language")}
                          className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200 flex items-center justify-center"
                        >
                          <Icon icon={i18n.language?.toLowerCase() == "id" ? "twemoji:flag-indonesia" : "flag:us-4x3"} className="text-[22px] object-cover rounded-[2px]" />
                        </button>
                      </Menu.Target>
                      <Menu.Dropdown w={150}>
                        <Menu.Label>{t("language")}</Menu.Label>
                        <Menu.Item bg={i18n.language?.toLowerCase() == "id" ? "gray.1" : undefined} onClick={() => i18n.changeLanguage("id")}>
                          <Flex align="center" gap={10}>
                            <Icon icon="twemoji:flag-indonesia" className="text-[24px]" />
                            <Text size="sm">Indonesia</Text>
                          </Flex>
                        </Menu.Item>
                        <Menu.Item bg={i18n.language?.toLowerCase() == "en" ? "gray.1" : undefined} onClick={() => i18n.changeLanguage("en")}>
                          <Flex align="center" gap={10}>
                            <Icon icon="flag:us-4x3" className="text-[24px] object-cover rounded-[2px]" />
                            <Text size="sm">English</Text>
                          </Flex>
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                    <button type="button" className="relative rounded-full bg-gray-800 w-9 h-9 text-primary-dark border border-primary-light-200 hover:bg-primary-light-200" onClick={() => setShowNotifications(!showNotifications)}>
                      <FontAwesomeIcon icon={showNotifications ? Bell : faBell} />
                    </button>
                    {role === "Creator" && route !== "/dashboard/my-event/[slug]" ? (
                      <>
                        <Button label="" startIcon={faTicket} color="secondary" className="md:hidden !px-3 !py-2" onClick={() => router.push("/dashboard/create-event")} />
                        <Button label={t("dashboard.createEvent")} startIcon={faTicket} color="secondary" className="hidden md:inline-flex px-4 text-sm font-semibold rounded-full border border-primary-light-200 hover:bg-primary-light-200" onClick={() => router.push("/dashboard/create-event")} />
                      </>
                    ) : (
                      role === "Creator" && (
                        <>
                          <Button label="" startIcon={faEdit} color="secondary" className="md:hidden !px-3 !py-2" onClick={() => router.push(`/dashboard/edit-event/${params.slug}`)} />
                          <Button label={t("dashboard.edit")} color="secondary" className="hidden md:inline-flex" onClick={() => router.push(`/dashboard/edit-event/${params.slug}`)} startIcon={faEdit} />
                          <Button label="" startIcon={faEye} color="primary" className="md:hidden !px-3 !py-2 mr-0" onClick={() => {
                            if (window.location.hostname === "dashboard.kolektix.com") {
                              window.open(`https://kolektix.com/event/${params.slug}`, '_blank');
                            } else {
                              window.open(`${window.location.origin}/event/${params.slug}`, '_blank');
                            }
                          }} />
                          <Button label={t("dashboard.preview")} color="primary" startIcon={faEye} className="hidden md:inline-flex mr-0" onClick={() => {
                            if (window.location.hostname === "dashboard.kolektix.com") {
                              window.open(`https://kolektix.com/event/${params.slug}`, '_blank');
                            } else {
                              window.open(`${window.location.origin}/event/${params.slug}`, '_blank');
                            }
                          }} />
                        </>
                      )
                    )}
                    <div>
                      <div className="bg-white rounded-full px-2 py-1.5 w-20 border border-primary-light-200">
                        <button
                          type="button"
                          className="w-full relative flex max-w-xs items-center rounded-full text-sm justify-around"
                          id="user-menu-button"
                          aria-expanded="false"
                          aria-haspopup="true"
                          onClick={() => setShowUserMenu(!showUserMenu)}
                        >
                          <FontAwesomeIcon icon={faBars} className="text-primary-base" />
                          <Image className="h-6 w-6 rounded-full border border-primary-light-200" src={users?.has_creator?.image_url || Avatar} alt="" width={24} height={24} />
                        </button>
                      </div>
                      <Fade isShowing={showUserMenu}>
                        <div
                          ref={outsideClickMenu}
                          className={`absolute right-2 z-10 mt-5 w-48 origin-top-right divide-y divide-primary-light-200 rounded-md bg-white shadow-lg transition-opacity duration-200 ${showUserMenu ? "opacity-100" : "opacity-0"}`}
                          role="menu"
                          aria-orientation="vertical"
                          aria-labelledby="user-menu-button"
                          tabIndex={-1}
                        >
                          <Stack px={15} py={10} gap={5}>
                            <Text size="sm" c="gray.8" fw={600}>
                              Hi, {users?.name}
                            </Text>
                            <Text size="xs" c="gray" mt={-3}>
                              {users?.email}
                            </Text>
                          </Stack>


                          <button className="block px-4 pt-2 pb-3 w-full text-start text-xs text-dark hover:bg-primary-light rounded-b-md" role="menuitem" tabIndex={-1} onClick={handleLogout} id="user-menu-item-2">
                            <FontAwesomeIcon icon={faRightFromBracket} className="mr-2" />
                            {t("dashboard.logout")}
                          </button>
                        </div>
                      </Fade>
                    </div>
                  </Flex>
                </div>
              </div>
              <div className="min-w-0 flex-1 max-w-full overflow-x-clip">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  );
};

export default SidebarComponent;