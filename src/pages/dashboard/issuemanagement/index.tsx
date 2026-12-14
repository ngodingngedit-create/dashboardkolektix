import { useState, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { SegmentedControl } from "@mantine/core";
import {
    Card, CardBody, Button, Input, Textarea,
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Chip, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem,
    Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure,
    Tooltip, SortDescriptor
} from "@nextui-org/react";
import {
    DndContext, DragOverlay, PointerSensor, KeyboardSensor,
    useSensor, useSensors, useDroppable,
    type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Icon } from "@iconify/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTrash, faUsers, faTag } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import useLoggedUser from "@/utils/useLoggedUser";
import { Get, Post, Put, Delete } from "@/utils/REST";
import { Project, ApiProject, ApiProjectMember, UserMember, Label, Issue, BoardList } from "@/types/issuemanagement";
import axios from "axios";
import config from "@/Config";
import Cookies from "js-cookie";
import { useSidebar } from "@/components/SidebarComponent";
import { useTranslation } from "react-i18next";

type UserOption = { user_id: number; name: string };

// OWASP API10/API4: respons downstream tidak dipercaya buta — semua akses
// di bawah defensif (optional chaining + Array.isArray) dan fetch dibatasi timeout.
const API_TIMEOUT_MS = 15000;
const MAX_PROJECT_PAGES = 20;
const MAX_USER_PAGES = 20;

const getAuthHeaders = () => {
    const token = Cookies.get("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// API bisa mengirim user sebagai angka id, string numerik, atau objek
// ({ user_id|id, name, has_user|user: { id, name } }). Normalisasi ke { user_id, name? }.
const extractUserRef = (value: any): { user_id: number; name?: string } | null => {
    if (value == null) return null;
    if (typeof value === "number") {
        return Number.isFinite(value) && value > 0 ? { user_id: value } : null;
    }
    if (typeof value === "string") {
        const parsed = parseInt(value, 10);
        return Number.isFinite(parsed) && parsed > 0 && String(parsed) === value.trim() ? { user_id: parsed } : null;
    }
    if (typeof value === "object") {
        const nested = value.has_user ?? value.user;
        const id = Number(value.user_id ?? value.id ?? nested?.id);
        if (!Number.isFinite(id) || id <= 0) return null;
        const rawName = value.name ?? nested?.name;
        const name = typeof rawName === "string" && rawName.trim() ? rawName.trim() : undefined;
        return name ? { user_id: id, name } : { user_id: id };
    }
    return null;
};

// Nama untuk ditampilkan — fallback "—", bukan angka ID.
const resolveUserName = (users: UserOption[], userId?: number | null): string => {
    if (!userId) return "—";
    return users.find((u) => u.user_id === userId)?.name?.trim() || "—";
};

const getInitials = (name?: string | null): string => {
    const trimmed = name?.trim();
    if (!trimmed || trimmed === "—") return "—";
    const parts = trimmed.split(/\s+/);
    const initials = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? parts[0]?.[1] ?? ""}`;
    return initials.trim().toUpperCase() || "—";
};

const defaultBoardLists = (): Project["board"]["lists"] => ([
    { name: "To Do", position: 1, issues: [] },
    { name: "In Progress", position: 2, issues: [] },
    { name: "Done", position: 3, issues: [] },
]);

const cloneProject = (project: Project): Project => JSON.parse(JSON.stringify(project)) as Project;

// Satu bentuk payload untuk POST, PUT, dan autosave board — field di-petik
// eksplisit (allowlist), nama kolom di-trim, position dinormalisasi mengikuti urutan.
const buildProjectPayload = (project: Project): Project => ({
    id: project.id,
    slug_url: project.slug_url,
    name: project.name,
    description: project.description,
    creator_id: project.creator_id,
    members: (project.members ?? []).map((m) => ({
        user_id: m.user_id,
        role: m.role,
        ...(m.name ? { name: m.name } : {}),
    })),
    labels: (project.labels ?? []).map((l) => ({ key: l.key, name: l.name, color: l.color })),
    board: {
        name: project.board.name,
        lists: (project.board.lists ?? []).map((list, i) => ({
            name: list.name.trim(),
            position: i + 1,
            issues: (list.issues ?? []).map((issue) => ({
                ...(issue.id != null ? { id: issue.id } : {}),
                title: issue.title,
                description: issue.description,
                priority: issue.priority,
                assignees: [...(issue.assignees ?? [])],
                labels: [...(issue.labels ?? [])],
                comments: (issue.comments ?? []).map((c) => ({
                    user_id: c.user_id,
                    comment: c.comment,
                    ...(c.name ? { name: c.name } : {}),
                })),
            })),
        })),
    },
});

// Pindah satu issue dari satu kolom ke kolom lain (atau posisi lain di kolom
// yang sama) secara immutable terhadap list yang disentuh. Mengembalikan
// project baru; bila sumber tidak valid, project asal dikembalikan apa adanya.
const moveIssueInLists = (
    project: Project,
    fromListIdx: number,
    fromIssueIdx: number,
    toListIdx: number,
    toIssueIdx: number,
    replacement?: Issue,
): Project => {
    const lists = project.board.lists.map((l) => ({ ...l, issues: [...l.issues] }));
    const source = lists[fromListIdx];
    const target = lists[toListIdx];
    if (!source || !target) return project;
    const [moved] = source.issues.splice(fromIssueIdx, 1);
    if (!moved) return project;
    const insertAt = Math.max(0, Math.min(toIssueIdx, target.issues.length));
    target.issues.splice(insertAt, 0, replacement ?? moved);
    return { ...project, board: { ...project.board, lists } };
};

// --- Sub-components ---

const WorkspaceSidebar = ({ projects, selectedProject, onSelect, mobileOpen, onCloseMobile }: any) => {
    const { t } = useTranslation();
    return (
        <>
            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/40 z-[1100]"
                    onClick={onCloseMobile}
                />
            )}
            <div className={`w-[280px] bg-slate-50 text-slate-600 flex-col h-full border-r border-light-grey hidden md:flex ${mobileOpen ? '!flex fixed inset-y-0 left-0 z-[1150] shadow-2xl' : ''}`}>
            <div className="p-4 border-b border-light-grey bg-white">
                <div className="flex items-center gap-2.5 px-2">
                    <Image src="/images/logo.png" alt="Kolektix Logo" width={32} height={32} className="object-contain shrink-0" />
                    <div className="flex flex-col leading-none">
                        <span className="font-bold text-[15px] text-slate-900 tracking-tight leading-tight">{t("issue.work")}</span>
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] leading-none mt-1">{t("issue.spaces")}</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {/* Spaces List */}
                {projects && projects.length > 0 && (
                <div className="px-4 space-y-1">
                    {projects.map((p: any) => (
                        <div 
                            key={p.id}
                            onClick={() => onSelect(p)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${selectedProject?.id === p.id ? 'bg-blue-50 text-blue-600 shadow-sm border border-light-grey' : 'hover:bg-slate-200/50 text-slate-500'}`}
                        >
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#2463EB' }} />
                            <span className="text-sm font-medium truncate">{p.name}</span>
                        </div>
                    ))}
                </div>
                )}

                <div className="px-4 space-y-1 pt-2">
                    <div className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:bg-slate-200/50 rounded-lg cursor-pointer">
                        <Icon icon="mdi:account-group-outline" width={18} />
                        <span className="text-sm font-medium">{t("issue.teams")}</span>
                    </div>
                </div>
            </div>
        </div>
        </>
    );
};

const WorkspaceHeader = ({ project, onAddIssue, onEditWorkspace, editDisabled, viewMode, setViewMode, onCancel, onSave, onOpenSidebar }: any) => {
    const { t } = useTranslation();
    return (
        <div className="px-4 md:px-6 py-4 bg-white border-b border-light-grey">
            <div className="flex flex-wrap items-center gap-3 md:gap-6">
                <button
                    className="md:hidden p-2 -ml-1 rounded-lg hover:bg-slate-100 text-slate-600 shrink-0"
                    onClick={onOpenSidebar}
                    aria-label="Buka daftar workspace"
                >
                    <Icon icon="mdi:menu" width={22} />
                </button>
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-full cursor-pointer select-none shrink-0">
                    <Icon icon="mdi:cube-outline" className="text-blue-600" width={16} />
                    <span className="text-sm font-bold text-slate-700">{t("issue.productSpace")}</span>
                    <Icon icon="mdi:chevron-down" className="text-slate-400" width={16} />
                </div>

                <div className="relative flex-1 min-w-[200px] max-w-xl">
                    <Icon icon="mdi:magnify" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" width={16} />
                    <input
                        type="text"
                        placeholder={t("issue.searchTasks")}
                        className="w-full bg-slate-100 text-sm text-slate-600 rounded-full py-2 pr-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                    {/* HIDDEN-TEMP-FILTERS: hapus class "hidden" untuk mengembalikan Filter / Urutkan / Penanggung Jawab */}
                    <div className="hidden flex items-center gap-2">
                        <Button size="sm" variant="flat" className="bg-slate-100 text-slate-600 rounded-full h-8 px-3 font-bold border-none" startContent={<Icon icon="mdi:filter-variant" width={14} />}>
                            {t("issue.filter")}
                        </Button>
                        <Button size="sm" variant="flat" className="bg-slate-100 text-slate-600 rounded-full h-8 px-3 font-bold border-none" startContent={<Icon icon="mdi:sort" width={14} />}>
                            {t("issue.sort")}
                        </Button>
                        <Button size="sm" variant="flat" className="bg-slate-100 text-slate-600 rounded-full h-8 px-3 font-bold border-none" startContent={<Icon icon="mdi:account-multiple-outline" width={14} />}>
                            {t("issue.assignee")}
                        </Button>
                    </div>
                    {viewMode !== 'FORM' && (
                        <>
                            <SegmentedControl
                                size="xs"
                                radius="lg"
                                value={viewMode}
                                onChange={(value) => setViewMode(value as 'BOARD' | 'TABLE')}
                                data={[
                                    { label: t("issue.board"), value: 'BOARD' },
                                    { label: t("issue.table"), value: 'TABLE' },
                                ]}
                                styles={{
                                    root: { backgroundColor: '#f1f5f9' },
                                    indicator: { backgroundColor: '#fff' },
                                    label: { fontSize: 12, fontWeight: 700 },
                                }}
                            />
                            {project?.id && (
                                <Button
                                    size="sm"
                                    variant="flat"
                                    isDisabled={editDisabled}
                                    onClick={onEditWorkspace}
                                    className="bg-slate-100 text-slate-700 font-bold h-8 rounded-lg"
                                    startContent={<Icon icon="mdi:pencil-outline" width={16} />}
                                >
                                    {t("issue.editWorkspace")}
                                </Button>
                            )}
                            <Button
                                color="primary"
                                size="sm"
                                onClick={onAddIssue}
                                className="bg-blue-600 font-bold h-8 rounded-lg shadow-md shadow-blue-200"
                                startContent={<Icon icon="mdi:plus" width={16} />}
                            >
                                {t("issue.createIssue")}
                            </Button>
                        </>
                    )}
                </div>
</div>
            </div>
        );
    };

const MembersSection = ({ formData, setFormData, readOnly, users }: { formData: Project, setFormData: any, readOnly?: boolean, users: UserOption[] }) => {
    const { t } = useTranslation();
    const [newMember, setNewMember] = useState({ user_id: "", role: "developer" });

    const addMember = () => {
        if (!newMember.user_id) return;
        setFormData({
            ...formData,
            members: [...formData.members, { user_id: parseInt(newMember.user_id), role: newMember.role }]
        });
        setNewMember({ user_id: "", role: "developer" });
    };

    const selectedUser = users.find(u => u.user_id === parseInt(newMember.user_id));

    const removeMember = (index: number) => {
        const updated = [...formData.members];
        updated.splice(index, 1);
        setFormData({ ...formData, members: updated });
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faUsers} className="text-primary" />
                <h3 className="text-sm font-bold text-slate-800">{t("issue.teamMembers")}</h3>
            </div>
            {!readOnly && (
                <div className="flex flex-wrap items-end gap-4 bg-slate-50 p-4 rounded-xl border border-light-grey shadow-sm">
                    <Dropdown>
                        <DropdownTrigger>
                            <Button variant="bordered" size="sm" className="min-w-[220px] bg-white justify-start">
                                {selectedUser ? selectedUser.name : t("issue.selectUser")}
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label={t("issue.userSelection")}
                            className="max-h-72 overflow-y-auto"
                            onAction={(key) => setNewMember({ ...newMember, user_id: String(key) })}
                        >
                            {users.map((u) => (
                                <DropdownItem key={u.user_id} textValue={u.name}>
                                    {u.name}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>
                    <Dropdown>
                        <DropdownTrigger>
                            <Button variant="bordered" size="sm" className="capitalize min-w-[140px] bg-white">
                                {t("issue.role")}: {newMember.role}
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label={t("issue.roleSelection")}
                            onAction={(key) => setNewMember({ ...newMember, role: key as string })}
                        >
                            <DropdownItem key="owner">{t("issue.owner")}</DropdownItem>
                            <DropdownItem key="developer">{t("issue.developer")}</DropdownItem>
                            <DropdownItem key="tester">{t("issue.tester")}</DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                    <Button color="primary" size="sm" isIconOnly onClick={addMember} className="h-[32px] w-[32px]">
                        <FontAwesomeIcon icon={faPlus} />
                    </Button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {formData.members.map((member, i) => (
                    <Card key={i} className="border border-light-grey shadow-sm" shadow="none">
                        <CardBody className="p-3 flex flex-row justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                                    {getInitials(member.name || resolveUserName(users, member.user_id))}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold">{member.name || resolveUserName(users, member.user_id)}</span>
                                    <span className="text-[10px] uppercase tracking-wider text-primary font-bold">{member.role}</span>
                                </div>
                            </div>
                            {!readOnly && (
                                <Button isIconOnly size="sm" variant="light" color="danger" onClick={() => removeMember(i)}>
                                    <FontAwesomeIcon icon={faTrash} size="xs" />
                                </Button>
                            )}
                        </CardBody>
                    </Card>
                ))}
            </div>
        </div>
    );
};

const LabelsSection = ({ formData, setFormData, readOnly }: { formData: Project, setFormData: any, readOnly?: boolean }) => {
    const { t } = useTranslation();
    const [newLabel, setNewLabel] = useState({ name: "", color: "#3B82F6" });

    const addLabel = () => {
        if (!newLabel.name) return;
        const key = newLabel.name.toLowerCase().replace(/\s+/g, '-');
        setFormData({
            ...formData,
            labels: [...formData.labels, { key, name: newLabel.name, color: newLabel.color }]
        });
        setNewLabel({ name: "", color: "#3B82F6" });
    };

    const removeLabel = (index: number) => {
        const updated = [...formData.labels];
        updated.splice(index, 1);
        setFormData({ ...formData, labels: updated });
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <FontAwesomeIcon icon={faTag} className="text-primary" />
                <h3 className="text-sm font-bold text-slate-800">{t("issue.projectLabels")}</h3>
            </div>
            {!readOnly && (
                <div className="flex flex-wrap items-end gap-4 bg-slate-50 p-4 rounded-xl border border-light-grey shadow-sm">
                    <Input
                        label={t("issue.labelName")}
                        placeholder={t("issue.labelNamePlaceholder")}
                        size="sm"
                        value={newLabel.name}
                        onChange={(e) => setNewLabel({ ...newLabel, name: e.target.value })}
                        className="flex-1 min-w-[200px]"
                        variant="bordered"
                    />
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-slate-500 ml-1">{t("issue.color")}</label>
                        <input
                            type="color"
                            className="h-10 w-16 p-0 border-2 border-light-grey rounded cursor-pointer"
                            value={newLabel.color}
                            onChange={(e) => setNewLabel({ ...newLabel, color: e.target.value })}
                        />
                    </div>
                    <Button color="primary" size="sm" isIconOnly onClick={addLabel} className="h-[32px] w-[32px]">
                        <FontAwesomeIcon icon={faPlus} />
                    </Button>
                </div>
            )}

            <div className="flex gap-2 flex-wrap">
                {formData.labels.map((label, i) => (
                    <Chip
                        key={i}
                        onClose={readOnly ? undefined : () => removeLabel(i)}
                        variant="flat"
                        style={{ backgroundColor: `${label.color}20`, color: label.color, borderColor: label.color }}
                        className="font-semibold border"
                    >
                        {label.name}
                    </Chip>
                ))}
            </div>
        </div>
    );
};

const IssueDetailsModal = ({ isOpen, onOpenChange, issue, projectLabels, projectMembers, lists, currentListIndex, onUpdate, onDelete, readOnly, users, loggedUserId }: {
    isOpen: boolean,
    onOpenChange: any,
    issue: Issue,
    projectLabels: Label[],
    projectMembers: UserMember[],
    lists?: BoardList[],
    currentListIndex?: number,
    onUpdate: (issue: Issue, targetListIndex?: number) => void,
    onDelete: () => void,
    readOnly?: boolean,
    users: UserOption[],
    loggedUserId?: number
}) => {
    const { t } = useTranslation();
    const [data, setData] = useState<Issue>({ ...issue });
    const [newComment, setNewComment] = useState("");
    const [statusIdx, setStatusIdx] = useState<number>(currentListIndex ?? 0);

    useEffect(() => {
        setStatusIdx(currentListIndex ?? 0);
    }, [issue, currentListIndex]);

    const handleSave = () => {
        onUpdate(data, lists && lists.length > 0 ? statusIdx : undefined);
        onOpenChange();
    };

    const addComment = () => {
        if (!newComment) return;
        setData({
            ...data,
            comments: [...data.comments, { user_id: loggedUserId ?? 1, comment: newComment }]
        });
        setNewComment("");
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="3xl" scrollBehavior="inside">
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-1">
                            <h3 className="text-lg font-bold">{t("issue.details")}</h3>
                        </ModalHeader>
                        <ModalBody className="gap-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-2 space-y-4">
                                    <Input
                                        label={t("issue.title")}
                                        value={data.title}
                                        onChange={(e) => setData({ ...data, title: e.target.value })}
                                        variant="bordered"
                                        isDisabled={readOnly}
                                        classNames={{
                                            inputWrapper: "border-light-grey hover:border-slate-300 focus-within:!border-primary"
                                        }}
                                    />
                                    <Textarea
                                        label={t("issue.description")}
                                        value={data.description}
                                        onChange={(e) => setData({ ...data, description: e.target.value })}
                                        variant="bordered"
                                        minRows={4}
                                        isDisabled={readOnly}
                                        classNames={{
                                            inputWrapper: "border-light-grey hover:border-slate-300 focus-within:!border-primary"
                                        }}
                                    />

                                    <div className="space-y-2">
                                        <h4 className="text-sm font-semibold text-slate-600">{t("issue.comments")}</h4>
                                        {!readOnly && (
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder={t("issue.addComment")}
                                                    value={newComment}
                                                    onChange={(e) => setNewComment(e.target.value)}
                                                    variant="flat"
                                                    size="sm"
                                                />
                                                <Button color="primary" size="sm" isIconOnly onClick={addComment}>
                                                    <Icon icon="mdi:send" />
                                                </Button>
                                            </div>
                                        )}
                                        <div className="space-y-3 mt-4">
                                            {data.comments.map((c, i) => (
                                                <div key={i} className="bg-slate-50 p-3 rounded-lg border border-light-grey flex gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-[10px] font-bold text-primary-600 flex-shrink-0">
                                                        {getInitials(c.name || resolveUserName(users, c.user_id))}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-xs font-bold">{c.name || resolveUserName(users, c.user_id)}</span>
                                                        </div>
                                                        <p className="text-sm text-slate-600">{c.comment}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6 bg-slate-50 p-4 rounded-xl border border-light-grey">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("issue.status")}</label>
                                        <Dropdown>
                                            <DropdownTrigger>
                                                <Button
                                                    variant="bordered"
                                                    size="sm"
                                                    isDisabled={readOnly || !lists || lists.length === 0}
                                                    className="w-full bg-white justify-between capitalize"
                                                    endContent={<Icon icon="mdi:chevron-down" width={16} className="text-slate-400" />}
                                                >
                                                    {lists?.[statusIdx]?.name ?? "—"}
                                                </Button>
                                            </DropdownTrigger>
                                            <DropdownMenu
                                                aria-label={t("issue.status")}
                                                onAction={(key) => setStatusIdx(Number(key))}
                                            >
                                                {(lists ?? []).map((list, li) => (
                                                    <DropdownItem key={String(li)} textValue={list.name}>
                                                        {list.name}
                                                    </DropdownItem>
                                                ))}
                                            </DropdownMenu>
                                        </Dropdown>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("issue.priority")}</label>
                                        <div className="flex gap-1">
                                            {['low', 'medium', 'high'].map((p) => (
                                                <Button
                                                    key={p}
                                                    size="sm"
                                                    variant={data.priority === p ? "solid" : "flat"}
                                                    color={p === 'high' ? 'danger' : p === 'medium' ? 'warning' : 'success'}
                                                    onClick={readOnly ? undefined : () => setData({ ...data, priority: p as any })}
                                                    className="capitalize h-7 min-w-0 flex-1 px-0 text-[10px] font-bold"
                                                >
                                                    {t(`issue.${p}`)}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("issue.assignees")}</label>
                                        <div className="flex flex-wrap gap-2">
                                            {projectMembers.map((m) => (
                                                <Tooltip key={m.user_id} content={m.name || resolveUserName(users, m.user_id)}>
                                                    <Chip
                                                        size="sm"
                                                        variant={data.assignees.includes(m.user_id) ? "solid" : "flat"}
                                                        color="primary"
                                                        onClick={readOnly ? undefined : () => {
                                                            const updated = data.assignees.includes(m.user_id)
                                                                ? data.assignees.filter(id => id !== m.user_id)
                                                                : [...data.assignees, m.user_id];
                                                            setData({ ...data, assignees: updated });
                                                        }}
                                                        className={readOnly ? "" : "cursor-pointer"}
                                                    >
                                                        {m.name || resolveUserName(users, m.user_id)}
                                                    </Chip>
                                                </Tooltip>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t("issue.labels")}</label>
                                        <div className="flex flex-wrap gap-1">
                                            {projectLabels.map((l) => (
                                                <Chip
                                                    key={l.key}
                                                    size="sm"
                                                    variant={data.labels.includes(l.key) ? "solid" : "flat"}
                                                    style={data.labels.includes(l.key) ? { backgroundColor: l.color } : { color: l.color, borderColor: l.color }}
                                                    onClick={readOnly ? undefined : () => {
                                                        const updated = data.labels.includes(l.key)
                                                            ? data.labels.filter(k => k !== l.key)
                                                            : [...data.labels, l.key];
                                                        setData({ ...data, labels: updated });
                                                    }}
                                                    className={readOnly ? "font-semibold" : "cursor-pointer font-semibold"}
                                                >
                                                    {l.name}
                                                </Chip>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </ModalBody>
                        <ModalFooter className="border-t border-light-grey bg-white/50 h-2" />
                    </>
                )}
            </ModalContent>

            {/* Global Sticky Footer for Modal Actions */}
            {isOpen && (
                <div 
                    className="fixed bottom-0 left-0 md:left-[65px] transition-all duration-300"
                    style={{
                        right: 0,
                        backgroundColor: 'white',
                        padding: '16px 20px',
                        borderTop: '1px solid #e9ecef',
                        boxShadow: '0 -4px 12px rgba(0,0,0,0.1)',
                        zIndex: 10000,
                    }}
                >
                    <div className="flex flex-wrap justify-between items-center gap-3 px-0 md:px-10">
                        {!readOnly ? (
                            <>
                                <Button
                                    variant="light"
                                    color="danger"
                                    onClick={() => { onDelete(); onOpenChange(false); }}
                                    startContent={<Icon icon="mdi:trash-can-outline" width={18} />}
                                    className="font-bold text-red-500"
                                >
                                    {t("issue.deleteTask")}
                                </Button>
                                <div className="flex flex-wrap gap-4">
                                    <Button 
                                        variant="flat" 
                                        onPress={() => onOpenChange(false)}
                                        startContent={<Icon icon="mdi:close" width={18} />}
                                        className="font-bold text-slate-600 px-8 h-11"
                                    >
                                        {t("issue.cancel")}
                                    </Button>
                                    <Button 
                                        color="primary" 
                                        onClick={handleSave}
                                        startContent={<Icon icon="mdi:check" width={18} />}
                                        className="bg-[#194e9e] font-bold text-white shadow-lg shadow-blue-100 px-10 h-11"
                                    >
                                        {t("issue.saveChanges")}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="w-full flex justify-end">
                                <Button 
                                    variant="flat" 
                                    onPress={() => onOpenChange(false)} 
                                    className="font-bold px-10 h-11"
                                    startContent={<Icon icon="mdi:close" width={18} />}
                                >
                                    {t("issue.close")}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Modal>
    );
};

const COLUMN_DOT: Record<string, string> = {
    "To Do": "bg-blue-400",
    "Todo": "bg-blue-400",
    "In Progress": "bg-blue-600",
    "Doing": "bg-blue-600",
    "Done": "bg-blue-800",
};

const EMPTY_CONTENT_KEYS: Record<string, { titleKey: string; descKey: string; icon: string; showAdd: boolean }> = {
    "To Do": {
        titleKey: "issue.emptyPlanTitle",
        descKey: "issue.emptyPlanDesc",
        icon: "mdi:clipboard-text-outline",
        showAdd: true,
    },
    "Todo": {
        titleKey: "issue.emptyPlanTitle",
        descKey: "issue.emptyPlanDesc",
        icon: "mdi:clipboard-text-outline",
        showAdd: true,
    },
    "In Progress": {
        titleKey: "issue.emptyActiveTitle",
        descKey: "issue.emptyActiveDesc",
        icon: "mdi:account-cog-outline",
        showAdd: false,
    },
    "Doing": {
        titleKey: "issue.emptyActiveTitle",
        descKey: "issue.emptyActiveDesc",
        icon: "mdi:account-cog-outline",
        showAdd: false,
    },
    "Done": {
        titleKey: "issue.emptyDoneTitle",
        descKey: "issue.emptyDoneDesc",
        icon: "mdi:check-decagram-outline",
        showAdd: false,
    },
};

const PRIORITY_COLOR: Record<string, string> = {
    low: "text-slate-400",
    medium: "text-amber-500",
    high: "text-red-500",
};

const TableSection = ({ formData, setFormData, readOnly, users, loggedUserId, onPersist }: { formData: Project, setFormData: any, readOnly?: boolean, users: UserOption[], loggedUserId?: number, onPersist?: (next: Project) => void }) => {
    const { t } = useTranslation();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedIssue, setSelectedIssue] = useState<{ listIdx: number, issueIdx: number } | null>(null);

    // Flatten board lists → rows
    const rows: { listIdx: number; issueIdx: number; title: string; status: string; priority: string; assignees: number[]; labels: string[]; comments: number }[] = [];
    formData.board.lists.forEach((list, listIdx) => {
        list.issues.forEach((issue, issueIdx) => {
            rows.push({
                listIdx,
                issueIdx,
                title: issue.title || t("issue.untitledIssue"),
                status: list.name,
                priority: issue.priority,
                assignees: issue.assignees || [],
                labels: issue.labels || [],
                comments: issue.comments?.length || 0,
            });
        });
    });

    const handleEditIssue = (listIdx: number, issueIdx: number) => {
        setSelectedIssue({ listIdx, issueIdx });
        onOpen();
    };

    const getUserName = (userId: number) => resolveUserName(users, userId);

    const getLabelInfo = (key: string) => {
        const l = formData.labels.find((x) => x.key === key);
        return l || { name: key, color: "#94a3b8" };
    };

    const removeIssue = (listIndex: number, issueIndex: number) => {
        const lists = formData.board.lists.map((l) => ({ ...l, issues: [...l.issues] }));
        lists[listIndex].issues.splice(issueIndex, 1);
        const next: Project = { ...formData, board: { ...formData.board, lists } };
        setFormData(next);
        onPersist?.(next);
    };

    return (
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50">
            <div className="flex-1 overflow-auto p-6">
                <Table
                    isStriped
                    aria-label={t("issue.tableAriaLabel")}
                    selectionMode="single"
                    onRowAction={(key) => {
                        const row = rows[Number(key)];
                        if (row) handleEditIssue(row.listIdx, row.issueIdx);
                    }}
                    classNames={{
                        tr: "cursor-pointer",
                    }}
                >
                    <TableHeader>
                        <TableColumn key="title">{t("issue.title")}</TableColumn>
                        <TableColumn key="status">{t("issue.status")}</TableColumn>
                        <TableColumn key="priority">{t("issue.priority")}</TableColumn>
                        <TableColumn key="assignees">{t("issue.assignees")}</TableColumn>
                        <TableColumn key="labels">{t("issue.labels")}</TableColumn>
                        <TableColumn key="comments" align="end">{t("issue.comments")}</TableColumn>
                    </TableHeader>
                    <TableBody items={rows.map((r, i) => ({ ...r, key: String(i) }))} emptyContent={t("issue.noIssues")}>
                        {(item: any) => (
                            <TableRow key={item.key}>
                                <TableCell>
                                    <span className="font-bold text-sm text-slate-700">{item.title}</span>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${COLUMN_DOT[item.status] || 'bg-slate-400'}`} />
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.status}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className={`text-xs font-bold uppercase ${PRIORITY_COLOR[item.priority] || 'text-slate-400'}`}>{t(`issue.${item.priority}`, { defaultValue: item.priority })}</span>
                                </TableCell>
                                <TableCell>
                                    <div className="flex -space-x-1.5 items-center">
                                        {item.assignees.length > 0 ? item.assignees.map((id: number, i: number) => (
                                            <div key={i} title={getUserName(id)} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white text-[8px] flex items-center justify-center font-bold text-slate-700">
                                                {getInitials(getUserName(id))}
                                            </div>
                                        )) : (
                                            <span className="text-xs text-slate-300">—</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        {item.labels.length > 0 ? item.labels.map((lKey: string, i: number) => {
                                            const lInfo = getLabelInfo(lKey);
                                            return (
                                                <span key={i} className="px-2 py-0.5 rounded-md text-[10px] font-bold border" style={{ color: lInfo.color, borderColor: lInfo.color + "40", backgroundColor: lInfo.color + "10" }}>
                                                    {lInfo.name}
                                                </span>
                                            );
                                        }) : (
                                            <span className="text-xs text-slate-300">—</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center justify-end gap-1">
                                        <Icon icon="mdi:comment-outline" width={14} className="text-slate-400" />
                                        <span className="text-xs font-bold text-slate-500">{item.comments}</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                {/* ponytail: NextUI table mobile overflow — wrapper gives h-scroll; replace with card list when >6 cols */}
                <style>{`@media (max-width: 767px) { [aria-label="${t("issue.tableAriaLabel")}"] { display: block; overflow-x: auto; white-space: nowrap; } }`}</style>
            </div>

            {selectedIssue && (
                <IssueDetailsModal
                    isOpen={isOpen}
                    onOpenChange={onOpenChange}
                    issue={formData.board.lists[selectedIssue.listIdx].issues[selectedIssue.issueIdx]}
                    projectLabels={formData.labels}
                    projectMembers={formData.members}
                    lists={formData.board.lists}
                    currentListIndex={selectedIssue.listIdx}
                    readOnly={readOnly}
                    users={users}
                    loggedUserId={loggedUserId}
                    onUpdate={(updatedIssue: any, targetListIdx?: number) => {
                        if (readOnly) return;
                        const toList = targetListIdx ?? selectedIssue.listIdx;
                        const toIdx = toList === selectedIssue.listIdx
                            ? selectedIssue.issueIdx
                            : formData.board.lists[toList].issues.length;
                        const next = moveIssueInLists(formData, selectedIssue.listIdx, selectedIssue.issueIdx, toList, toIdx, updatedIssue);
                        setFormData(next);
                        onPersist?.(next);
                    }}
                    onDelete={() => {
                        if (readOnly) return;
                        removeIssue(selectedIssue.listIdx, selectedIssue.issueIdx);
                        onOpenChange();
                    }}
                />
            )}
        </div>
    );
};

const SortableIssueCard = ({ id, disabled, children }: { id: string, disabled?: boolean, children: ReactNode }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            className={isDragging ? "opacity-40" : ""}
            {...attributes}
            {...listeners}
        >
            {children}
        </div>
    );
};

const DroppableBoardColumn = ({ id, className, children }: { id: string, className?: string, children: ReactNode }) => {
    const { setNodeRef, isOver } = useDroppable({ id });
    return (
        <div ref={setNodeRef} className={`${className ?? ""} ${isOver ? "ring-2 ring-blue-400 bg-blue-50/60" : ""}`}>
            {children}
        </div>
    );
};

const BoardSection = ({ formData, setFormData, readOnly, users, loggedUserId, onPersist }: { formData: Project, setFormData: any, readOnly?: boolean, users: UserOption[], loggedUserId?: number, onPersist?: (next: Project) => void }) => {
    const { t } = useTranslation();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedIssue, setSelectedIssue] = useState<{ listIdx: number, issueIdx: number } | null>(null);
    const [activeIssue, setActiveIssue] = useState<{ listIdx: number, issueIdx: number } | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const parseCardId = (id: string) => {
        const [listIdx, issueIdx] = id.split("-").map(Number);
        return { listIdx, issueIdx };
    };

    const handleDragStart = (event: DragStartEvent) => {
        if (readOnly) return;
        setActiveIssue(parseCardId(String(event.active.id)));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveIssue(null);
        if (readOnly || !event.over) return;
        const from = parseCardId(String(event.active.id));
        const overId = String(event.over.id);
        let toListIdx = from.listIdx;
        let toIssueIdx = from.issueIdx;
        if (overId.startsWith("list-")) {
            toListIdx = Number(overId.slice("list-".length));
            toIssueIdx = formData.board.lists[toListIdx]?.issues.length ?? 0;
        } else {
            const target = parseCardId(overId);
            toListIdx = target.listIdx;
            toIssueIdx = target.issueIdx;
        }
        if (from.listIdx === toListIdx && from.issueIdx === toIssueIdx) return;
        const next = moveIssueInLists(formData, from.listIdx, from.issueIdx, toListIdx, toIssueIdx);
        setFormData(next);
        onPersist?.(next);
    };

    const handleDragCancel = () => setActiveIssue(null);

    const removeIssue = (listIndex: number, issueIndex: number) => {
        const lists = formData.board.lists.map((l) => ({ ...l, issues: [...l.issues] }));
        lists[listIndex].issues.splice(issueIndex, 1);
        const next: Project = { ...formData, board: { ...formData.board, lists } };
        setFormData(next);
        onPersist?.(next);
    };

    const addIssue = (listIndex: number) => {
        const newIssue: Issue = {
            title: t("issue.newIssue"),
            description: "",
            priority: "medium",
            assignees: [],
            labels: [],
            comments: []
        };
        const lists = formData.board.lists.map((l) => ({ ...l, issues: [...l.issues] }));
        lists[listIndex].issues.push(newIssue);
        setFormData({
            ...formData,
            board: { ...formData.board, lists }
        });
    };

    const handleEditIssue = (listIdx: number, issueIdx: number) => {
        setSelectedIssue({ listIdx, issueIdx });
        onOpen();
    };

    return (
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50">
            <div className="flex gap-4 overflow-x-auto p-6 items-start h-full no-scrollbar">
                {formData.board.lists.map((list, listIdx) => {
                    const content = EMPTY_CONTENT_KEYS[list.name] || { titleKey: "issue.emptyDefaultTitle", descKey: "issue.emptyDefaultDesc", icon: "mdi:clipboard-text-outline", showAdd: false };
                    return (
                    <DroppableBoardColumn key={listIdx} id={`list-${listIdx}`} className="min-w-[320px] max-w-[320px] flex flex-col max-h-full bg-slate-100/70 rounded-2xl p-3">
                        <div className="flex justify-between items-center mb-3 px-1">
                            <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${COLUMN_DOT[list.name] || 'bg-slate-400'}`} />
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{list.name}</span>
                                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500">{list.issues.length}</span>
                            </div>
                        </div>

                        <div className="space-y-3 overflow-y-auto pr-1 no-scrollbar pb-20">
                            {list.issues.length === 0 && (
                                <div className="bg-white rounded-xl border border-light-grey shadow-sm py-8 px-4 flex flex-col items-center gap-2 text-center">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                        <Icon icon={content.icon} width={24} />
                                    </div>
                                    <span className="text-sm font-bold text-slate-600">{t(content.titleKey)}</span>
                                    <span className="text-xs text-slate-400 leading-relaxed">{t(content.descKey)}</span>
                                    {content.showAdd && !readOnly && (
                                        <Button size="sm" variant="flat" className="mt-1 bg-blue-50 text-blue-600 font-bold rounded-full h-8 px-3 border-none" startContent={<Icon icon="mdi:plus" width={14} />} onClick={() => addIssue(listIdx)}>
                                            {t("issue.addFirstTask")}
                                        </Button>
                                    )}
                                </div>
                            )}
                            <SortableContext items={list.issues.map((_, i) => `${listIdx}-${i}`)} strategy={verticalListSortingStrategy}>
                            {list.issues.map((issue, issueIdx) => (
                                <SortableIssueCard key={issueIdx} id={`${listIdx}-${issueIdx}`} disabled={readOnly}>
                                <Card
                                    key={issueIdx}
                                    isPressable
                                    onPress={() => handleEditIssue(listIdx, issueIdx)}
                                    className="shadow-sm border border-light-grey hover:border-slate-300 transition-all bg-white w-full group/card"
                                    shadow="none"
                                >
                                    <CardBody className="p-4 space-y-3">
                                        <div className="flex justify-between items-start gap-2">
                                            <span className="font-bold text-sm text-slate-700 text-left line-clamp-2 leading-snug group-hover/card:text-blue-600 transition-colors">{issue.title || t("issue.untitledIssue")}</span>
                                        </div>

                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                            <div className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md border border-light-grey">
                                                <Icon icon="solar:calendar-linear" width={12} />
                                                <span>May 13, 2026</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-1">
                                            <div className="flex items-center gap-1.5">
                                                <Icon icon="mdi:bookmark" className="text-green-500" width={16} />
                                                <span className="text-[10px] font-black text-slate-400 tracking-tighter uppercase">SCRUM-{listIdx}{issueIdx}</span>
                                            </div>
                                            <div className="flex -space-x-1.5 items-center">
                                                {issue.assignees.length > 0 ? issue.assignees.map((id, i) => (
                                                    <div key={i} title={resolveUserName(users, id)} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white text-[8px] flex items-center justify-center font-bold text-slate-700">
                                                        {getInitials(resolveUserName(users, id))}
                                                    </div>
                                                )) : (
                                                    <div className="w-6 h-6 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-slate-300">
                                                        <Icon icon="mdi:account-outline" width={12} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {issue.labels.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {issue.labels.map((lKey, i) => {
                                                    const label = formData.labels.find(l => l.key === lKey);
                                                    return (
                                                        <div 
                                                            key={i}
                                                            className="h-1 rounded-full flex-1"
                                                            style={{ backgroundColor: label ? label.color : '#64748b' }}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </CardBody>
                                </Card>
                                </SortableIssueCard>
                            ))}
                            </SortableContext>
                            {!readOnly && (
                                <Button
                                    fullWidth
                                    variant="light"
                                    size="sm"
                                    startContent={<Icon icon="mdi:plus" width={18} />}
                                    onClick={() => addIssue(listIdx)}
                                    className="text-slate-400 hover:text-slate-600 font-bold justify-start px-2 h-10 hover:bg-slate-50 transition-colors"
                                >
                                    {t("issue.create")}
                                </Button>
                            )}
                        </div>
                    </DroppableBoardColumn>
                    );
                })}
            </div>

        <DragOverlay>
            {activeIssue ? (
                <div className="w-[320px] rounded-xl border border-blue-300 bg-white p-4 shadow-xl">
                    <span className="font-bold text-sm text-slate-700 line-clamp-2">
                        {formData.board.lists[activeIssue.listIdx]?.issues[activeIssue.issueIdx]?.title || t("issue.untitledIssue")}
                    </span>
                </div>
            ) : null}
        </DragOverlay>

        {selectedIssue && (
                <IssueDetailsModal
                    isOpen={isOpen}
                    onOpenChange={onOpenChange}
                    issue={formData.board.lists[selectedIssue.listIdx].issues[selectedIssue.issueIdx]}
                    projectLabels={formData.labels}
                    projectMembers={formData.members}
                    lists={formData.board.lists}
                    currentListIndex={selectedIssue.listIdx}
                    readOnly={readOnly}
                    users={users}
                    loggedUserId={loggedUserId}
                    onUpdate={(updatedIssue, targetListIdx) => {
                        if (readOnly) return;
                        const toList = targetListIdx ?? selectedIssue.listIdx;
                        const toIdx = toList === selectedIssue.listIdx
                            ? selectedIssue.issueIdx
                            : formData.board.lists[toList].issues.length;
                        const next = moveIssueInLists(formData, selectedIssue.listIdx, selectedIssue.issueIdx, toList, toIdx, updatedIssue);
                        setFormData(next);
                        onPersist?.(next);
                    }}
                    onDelete={() => {
                        if (readOnly) return;
                        removeIssue(selectedIssue.listIdx, selectedIssue.issueIdx);
                        onOpenChange();
                    }}
                />
            )}
        </div>
        </DndContext>
    );
};

// --- Main Page Component ---

const ProjectFormSection = ({ formData, setFormData, isReadOnly, setViewMode, onCancel, handleSubmit, users }: any) => {
    const { t } = useTranslation();
    const isEditMode = Boolean(formData.id);

    const updateLists = (lists: BoardList[]) =>
        setFormData({ ...formData, board: { ...formData.board, lists: lists.map((l, i) => ({ ...l, position: i + 1 })) } });

    const renameList = (index: number, name: string) => {
        updateLists(formData.board.lists.map((l: BoardList, i: number) => (i === index ? { ...l, name } : l)));
    };

    const addList = () => {
        const base = t("issue.newColumn");
        const existing = new Set(formData.board.lists.map((l: BoardList) => l.name.trim().toLowerCase()));
        let name = base;
        let suffix = 2;
        while (existing.has(name.trim().toLowerCase())) {
            name = `${base} ${suffix}`;
            suffix += 1;
        }
        updateLists([...formData.board.lists, { name, position: formData.board.lists.length + 1, issues: [] }]);
    };

    const removeList = (index: number) => {
        if (formData.board.lists.length <= 1) return;
        if ((formData.board.lists[index].issues?.length ?? 0) > 0) return;
        updateLists(formData.board.lists.filter((_: BoardList, i: number) => i !== index));
    };

    const moveList = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= formData.board.lists.length) return;
        const lists = [...formData.board.lists];
        [lists[index], lists[target]] = [lists[target], lists[index]];
        updateLists(lists);
    };

    return (
        <div className="h-full flex flex-col bg-slate-50/50">
            <div className="flex-1 overflow-y-auto p-6 md:p-10 pb-32">
                <div className="max-w-5xl mx-auto space-y-10">
                    {/* Header */}
                    <div className="border-b border-light-grey pb-5">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                            <span>{t("issue.workspace")}</span>
                            <Icon icon="mdi:chevron-right" width={12} />
                            <span className="text-blue-600">{isEditMode ? t("issue.editWorkspace") : t("issue.newTask")}</span>
                        </div>
                        <h1 className="mt-1.5 text-lg font-bold text-slate-900">
                            {isEditMode ? (formData.name || t("issue.editWorkspace")) : t("issue.newTaskIssue")}
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-500">{t("issue.newTaskDescription")}</p>
                    </div>

                    {/* Basic */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-sm font-bold text-slate-800">{t("issue.basicInformation")}</h2>
                            <p className="text-xs text-slate-400">{t("issue.basicInformationDescription")}</p>
                        </div>
                        <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-2 lg:gap-x-10">
                                <div>
                                    <Input
                                        label={t("issue.taskName")}
                                        placeholder={t("issue.taskNamePlaceholder")}
                                        labelPlacement="outside"
                                        size="sm"
                                        value={formData.name || ""}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        variant="bordered"
                                        isDisabled={isReadOnly}
                                        startContent={<Icon icon="mdi:format-title" className="text-slate-400" width={16} />}
                                        classNames={{
                                            label: "text-slate-700 font-bold mb-2",
                                            inputWrapper: "border-light-grey hover:border-slate-300 focus-within:!border-primary transition-colors rounded-lg bg-white"
                                        }}
                                    />
                                    <p className="text-[11px] text-slate-400 mt-1.5">{t("issue.taskNameHint")}</p>
                                </div>
                                <div>
                                    <Textarea
                                        label={t("issue.description")}
                                        placeholder={t("issue.taskDescriptionPlaceholder")}
                                        labelPlacement="outside"
                                        size="sm"
                                        minRows={1}
                                        value={formData.description || ""}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        variant="bordered"
                                        isDisabled={isReadOnly}
                                        classNames={{
                                            label: "text-slate-700 font-bold mb-2",
                                            inputWrapper: "border-light-grey hover:border-slate-300 focus-within:!border-primary transition-colors rounded-lg bg-white"
                                        }}
                                    />
                                </div>
                        </div>
                    </section>

                    {/* Team & Labels */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-sm font-bold text-slate-800">{t("issue.teamAndLabels")}</h2>
                            <p className="text-xs text-slate-400">{t("issue.teamAndLabelsDescription")}</p>
                        </div>
                        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-2 lg:gap-x-12">
                            <MembersSection formData={formData} setFormData={setFormData} readOnly={isReadOnly} users={users} />
                            <LabelsSection formData={formData} setFormData={setFormData} readOnly={isReadOnly} />
                        </div>
                    </section>

                    {/* Board Structure — editor kolom */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-sm font-bold text-slate-800">{t("issue.boardStructure")}</h2>
                            <p className="text-xs text-slate-400">{t("issue.boardStructureDescription", { name: formData.board.name })}</p>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {formData.board.lists.map((l: any, i: number) => {
                                const issueCount = l.issues?.length ?? 0;
                                const deleteBlocked = issueCount > 0;
                                return (
                                    <div key={i} className="flex w-[220px] shrink-0 flex-col rounded-lg border border-light-grey bg-slate-100/70 p-3">
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLUMN_DOT[l.name] || "bg-slate-400"}`} />
                                            <input
                                                value={l.name}
                                                disabled={isReadOnly}
                                                onChange={(e) => renameList(i, e.target.value)}
                                                aria-label={t("issue.columnName")}
                                                placeholder={t("issue.columnNamePlaceholder")}
                                                className="min-w-0 flex-1 border-b border-transparent bg-transparent py-0.5 text-sm font-bold text-slate-800 outline-none transition-colors focus:border-blue-500 disabled:opacity-60"
                                            />
                                            <span className="shrink-0 rounded border border-light-grey bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{i + 1}</span>
                                        </div>
                                        <p className="mt-1 text-[11px] text-slate-400">{t("issue.issueCount", { count: issueCount })}</p>
                                        <div className="mt-3 flex items-center gap-1">
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                isDisabled={isReadOnly || i === 0}
                                                onPress={() => moveList(i, -1)}
                                                aria-label={t("issue.moveColumnLeft")}
                                                className="h-7 w-7 min-w-7 text-slate-500"
                                            >
                                                <Icon icon="mdi:chevron-left" width={16} />
                                            </Button>
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                isDisabled={isReadOnly || i === formData.board.lists.length - 1}
                                                onPress={() => moveList(i, 1)}
                                                aria-label={t("issue.moveColumnRight")}
                                                className="h-7 w-7 min-w-7 text-slate-500"
                                            >
                                                <Icon icon="mdi:chevron-right" width={16} />
                                            </Button>
                                            <span className="flex-1" />
                                            <Button
                                                isIconOnly
                                                size="sm"
                                                variant="light"
                                                color="danger"
                                                isDisabled={isReadOnly || formData.board.lists.length <= 1 || deleteBlocked}
                                                onPress={() => removeList(i)}
                                                aria-label={t("issue.deleteColumn")}
                                                title={deleteBlocked ? t("issue.columnHasIssues") : undefined}
                                                className="h-7 w-7 min-w-7"
                                            >
                                                <FontAwesomeIcon icon={faTrash} size="xs" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                            {!isReadOnly && (
                                <button
                                    type="button"
                                    onClick={addList}
                                    className="flex w-[180px] shrink-0 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 text-sm font-bold text-slate-500 transition-colors hover:border-blue-400 hover:text-blue-600"
                                >
                                    <FontAwesomeIcon icon={faPlus} size="xs" />
                                    {t("issue.addColumn")}
                                </button>
                            )}
                        </div>
                        {formData.board.lists.some((l: any) => (l.issues?.length ?? 0) > 0) && (
                            <p className="mt-2 text-[11px] text-slate-400">{t("issue.columnHasIssues")}</p>
                        )}
                    </section>
                </div>
            </div>

            {/* Sticky Footer */}
            {!isReadOnly && (
                <div className="border-t border-light-grey bg-white px-6 py-4 md:px-10">
                    <div className="max-w-5xl mx-auto flex justify-end gap-4">
                        <Button
                            variant="flat"
                            color="default"
                            radius="lg"
                            startContent={<Icon icon="mdi:close" width={18} />}
                            onClick={() => (onCancel ? onCancel() : setViewMode('TABLE'))}
                            className="px-8 font-bold text-slate-600 h-11"
                        >
                            {t("issue.cancel")}
                        </Button>
                        <Button
                            color="primary"
                            radius="lg"
                            startContent={<Icon icon="mdi:check" width={18} />}
                            onClick={handleSubmit}
                            className="bg-blue-600 px-10 font-bold text-white shadow-lg shadow-blue-100 h-11"
                        >
                            {t("issue.saveTask")}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

const IssueManagement = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const { collapse } = useSidebar();
    const loggedUser = useLoggedUser();
    const [projects, setProjects] = useState<ApiProject[]>([]);
    const [users, setUsers] = useState<UserOption[]>([]);
    const [loading, setLoading] = useState(true);

    // View State
    const [viewMode, setViewMode] = useState<'BOARD' | 'TABLE' | 'FORM'>('TABLE');
    const [isReadOnly, setIsReadOnly] = useState(false);
    const [selectedProject, setSelectedProject] = useState<ApiProject | null>(null);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Project>({
        name: "",
        description: "",
        creator_id: 0,
        members: [],
        labels: [],
        board: {
            name: "Default Board",
            lists: defaultBoardLists(),
        }
    });

    const formSnapshotRef = useRef<Project | null>(null);
    const lastSavedRef = useRef<Project | null>(null);
    const loadedFromServerRef = useRef(false);

    const upsertUsers = (incoming: UserOption[]) => {
        const valid = incoming.filter((u) => u.user_id > 0 && u.name?.trim());
        if (valid.length === 0) return;
        setUsers((prev) => {
            const map = new Map(prev.map((u) => [u.user_id, u]));
            valid.forEach((u) => map.set(u.user_id, { user_id: u.user_id, name: u.name.trim() }));
            return Array.from(map.values());
        });
    };

    useEffect(() => {
        fetchProjects();
        fetchUsers();
    }, []);

    // useLoggedUser terisi async setelah mount — gabungkan user/creator login saat tersedia.
    useEffect(() => {
        if (!loggedUser?.id) return;
        upsertUsers([{ user_id: loggedUser.id, name: loggedUser.name?.trim() || "" }]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loggedUser?.id]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const headers = getAuthHeaders();
            // Respons my-projects ter-paginate: { success, data: { data: [...], next_page_url } }.
            // Ikuti next_page_url dengan batas halaman (API4: tanpa pagination tak terbatas).
            let nextUrl: string | null = `${config.wsUrl}my-projects`;
            const visited = new Set<string>();
            const collected: any[] = [];

            while (nextUrl && !visited.has(nextUrl) && visited.size < MAX_PROJECT_PAGES) {
                visited.add(nextUrl);
                const res: any = await axios.get(nextUrl, { headers, timeout: API_TIMEOUT_MS });
                const responseData = res.data;

                let pageData: any[] = [];
                let pageNext: string | null = null;
                if (Array.isArray(responseData?.data?.data)) {
                    pageData = responseData.data.data;
                    pageNext = typeof responseData.data.next_page_url === "string" ? responseData.data.next_page_url : null;
                } else if (Array.isArray(responseData?.data)) {
                    pageData = responseData.data;
                } else if (Array.isArray(responseData)) {
                    pageData = responseData;
                }
                if (!Array.isArray(pageData) || pageData.length === 0) break;
                collected.push(...pageData);
                nextUrl = pageNext;
            }

            // Allowlist field (API3): petik hanya field yang dipakai UI, jangan sebar objek mentah.
            const nestedUsers: UserOption[] = [];
            const mapped: ApiProject[] = collected
                .filter((p: any) => p && typeof p === "object" && p.id != null)
                .map((p: any) => {
                    const members: ApiProjectMember[] = (Array.isArray(p.members) ? p.members : [])
                        .map((m: any) => {
                            const ref = extractUserRef(m);
                            if (!ref) return null;
                            if (ref.name) nestedUsers.push({ user_id: ref.user_id, name: ref.name });
                            return {
                                user_id: ref.user_id,
                                role: typeof m?.role === "string" ? m.role : "developer",
                                ...(ref.name ? { has_user: { id: ref.user_id, name: ref.name } } : {}),
                            };
                        })
                        .filter(Boolean) as ApiProjectMember[];
                    return {
                        id: Number(p.id),
                        creator_id: Number(p.creator_id) || 0,
                        slug_url: typeof p.slug_url === "string" ? p.slug_url : null,
                        slug: typeof p.slug === "string" ? p.slug : null,
                        name: typeof p.name === "string" ? p.name : "",
                        description: typeof p.description === "string" ? p.description : "",
                        created_at: typeof p.created_at === "string" ? p.created_at : null,
                        boards_count: Number(p.boards_count) || 0,
                        members_count: Number(p.members_count) || members.length,
                        issues_count: Number(p.issues_count) || 0,
                        members,
                    };
                });

            setProjects(mapped);
            upsertUsers(nestedUsers);
            // View hanya Board/Table: muat detail project pertama (atau project
            // yang belum dipilih) supaya tabel/board langsung terisi isinya.
            if (mapped.length > 0 && !selectedProject) {
                handleSelectProject(mapped[0]);
            }
            return mapped;
        } catch (error) {
            console.error("Failed to fetch projects:", error);
            toast.error(t("issue.failedLoadProjects"));
            return [];
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        const headers = getAuthHeaders();

        const unwrapList = (rd: any): { list: any[]; next: string | null } => {
            if (Array.isArray(rd?.data?.data)) {
                return {
                    list: rd.data.data,
                    next: typeof rd.data.next_page_url === "string" ? rd.data.next_page_url : null,
                };
            }
            if (Array.isArray(rd?.data)) return { list: rd.data, next: null };
            if (Array.isArray(rd)) return { list: rd, next: null };
            return { list: [], next: null };
        };

        // GET creator dipakai halaman admin/permission sebagai daftar user flat:
        // item membawa user_id/id + name langsung (nested has_user bila ada).
        // Minta per_page besar; bila diabaikan server, ikuti next_page_url (dibatasi).
        const fetchCreatorUsers = async (): Promise<UserOption[]> => {
            const options: UserOption[] = [];
            let nextUrl: string | null = `${config.wsUrl}creator?per_page=1000`;
            const visited = new Set<string>();
            while (nextUrl && !visited.has(nextUrl) && visited.size < MAX_USER_PAGES) {
                visited.add(nextUrl);
                const res: any = await axios.get(nextUrl, { headers, timeout: API_TIMEOUT_MS });
                const { list, next } = unwrapList(res.data);
                if (list.length === 0) break;
                list.forEach((c: any) => {
                    if (!c || typeof c !== "object") return;
                    const nested = c.has_user ?? c.user;
                    const userId = Number(c.user_id ?? nested?.id ?? c.id);
                    const rawName = nested?.name ?? c.name;
                    const name = typeof rawName === "string" ? rawName.trim() : "";
                    if (Number.isFinite(userId) && userId > 0 && name) {
                        options.push({ user_id: userId, name });
                    }
                });
                nextUrl = next;
            }
            return options;
        };

        // Direktori semua user ({ id, name }) — endpoint admin; token Creator
        // kemungkinan ditolak server, jadi kegagalannya diabaikan (allSettled).
        const fetchAdminUsers = async (): Promise<UserOption[]> => {
            const res: any = await axios.get(`${config.wsUrl}admin-data/users?per_page=1000`, {
                headers,
                timeout: API_TIMEOUT_MS,
            });
            const { list } = unwrapList(res.data);
            const options: UserOption[] = [];
            list.forEach((u: any) => {
                const userId = Number(u?.id ?? u?.user_id);
                const name = typeof u?.name === "string" ? u.name.trim() : "";
                if (Number.isFinite(userId) && userId > 0 && name) {
                    options.push({ user_id: userId, name });
                }
            });
            return options;
        };

        const results = await Promise.allSettled([fetchCreatorUsers(), fetchAdminUsers()]);
        results.forEach((result) => {
            if (result.status === "fulfilled") {
                upsertUsers(result.value);
            } else {
                console.error("Failed to fetch user directory source:", result.reason);
            }
        });
    };

    const handleSelectProject = async (project: ApiProject, nextView: 'TABLE' | 'BOARD' = 'TABLE') => {
        setLoading(true);
        setSelectedProject(project);
        try {
            const slug = project.slug_url || project.slug;
            if (!slug) throw new Error("Project slug tidak tersedia");

            const headers = getAuthHeaders();
            const res: any = await axios.get(`${config.wsUrl}projects/${slug}/full`, { headers, timeout: API_TIMEOUT_MS });
            const responseData = res.data;
            if (!responseData?.success || !responseData.data || typeof responseData.data !== "object") {
                throw new Error("Respons project detail tidak valid");
            }
            const fullData = responseData.data;

            const nestedUsers: UserOption[] = [];
            const collectUser = (ref: { user_id: number; name?: string } | null) => {
                if (ref?.name) nestedUsers.push({ user_id: ref.user_id, name: ref.name });
                return ref;
            };

            const membersRaw: any[] = Array.isArray(fullData.members)
                ? fullData.members
                : Array.isArray(project.members)
                    ? project.members
                    : [];
            const members: UserMember[] = membersRaw
                .map((m: any) => {
                    const ref = collectUser(extractUserRef(m));
                    if (!ref) return null;
                    return {
                        user_id: ref.user_id,
                        role: typeof m?.role === "string" ? m.role : "developer",
                        ...(ref.name ? { name: ref.name } : {}),
                    };
                })
                .filter(Boolean) as UserMember[];

            // Label di level project (bila API menyediakan) + label yang melekat di issue.
            const labelMap = new Map<string, Label>();
            const registerLabel = (raw: any) => {
                if (!raw || typeof raw !== "object") return;
                const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "";
                const key = typeof raw.key === "string" && raw.key.trim() ? raw.key.trim() : name;
                if (!key) return;
                if (!labelMap.has(key)) {
                    labelMap.set(key, {
                        key,
                        name: name || key,
                        color: typeof raw.color === "string" && raw.color ? raw.color : "#3B82F6",
                    });
                }
            };
            if (Array.isArray(fullData.labels)) fullData.labels.forEach(registerLabel);

            const boardsRaw: any[] = Array.isArray(fullData.boards) ? fullData.boards : [];
            const boardRaw = boardsRaw[0] ?? {};
            const listsRaw: any[] = Array.isArray(boardRaw.lists) ? boardRaw.lists : [];

            const lists: Project["board"]["lists"] = listsRaw.map((l: any, lIdx: number) => ({
                name: typeof l?.name === "string" && l.name.trim() ? l.name : `List ${lIdx + 1}`,
                position: Number(l?.position) || lIdx + 1,
                issues: (Array.isArray(l?.issues) ? l.issues : []).map((i: any) => {
                    const assignees = (Array.isArray(i?.assignees) ? i.assignees : [])
                        .map((a: any) => collectUser(extractUserRef(a)))
                        .filter(Boolean)
                        .map((r: any) => r.user_id as number);

                    const labelKeys: string[] = (Array.isArray(i?.labels) ? i.labels : [])
                        .map((lbl: any) => {
                            if (typeof lbl === "string") return lbl;
                            registerLabel(lbl);
                            const key = lbl?.key ?? lbl?.name;
                            return typeof key === "string" && key ? key : lbl?.id != null ? String(lbl.id) : "";
                        })
                        .filter(Boolean);

                    const comments = (Array.isArray(i?.comments) ? i.comments : [])
                        .map((c: any) => {
                            const ref = collectUser(extractUserRef(c));
                            if (!ref) return null;
                            return {
                                user_id: ref.user_id,
                                comment: typeof c?.comment === "string" ? c.comment : typeof c?.body === "string" ? c.body : "",
                                ...(ref.name ? { name: ref.name } : {}),
                            };
                        })
                        .filter(Boolean);

                    return {
                        ...(typeof i?.id === "number" ? { id: i.id } : {}),
                        title: typeof i?.title === "string" ? i.title : "",
                        description: typeof i?.description === "string" ? i.description : "",
                        priority: (["low", "medium", "high"].includes(i?.priority) ? i.priority : "medium") as Issue["priority"],
                        assignees,
                        labels: labelKeys,
                        comments,
                    };
                }),
            }));

            upsertUsers(nestedUsers);

            const mappedData: Project = {
                id: Number(fullData.id) || project.id,
                slug_url: typeof fullData.slug_url === "string" ? fullData.slug_url : project.slug_url ?? undefined,
                name: typeof fullData.name === "string" ? fullData.name : project.name,
                description: typeof fullData.description === "string" ? fullData.description : project.description ?? "",
                creator_id: Number(fullData.creator_id) || project.creator_id,
                members,
                labels: Array.from(labelMap.values()),
                board: {
                    name: typeof boardRaw?.name === "string" && boardRaw.name.trim() ? boardRaw.name : "Default Board",
                    lists: lists.length > 0 ? lists : defaultBoardLists(),
                },
            };
            setFormData(mappedData);
            lastSavedRef.current = cloneProject(mappedData);
            loadedFromServerRef.current = true;
            setViewMode(nextView);
        } catch (error) {
            console.error("Failed to fetch project detail:", error);
            toast.error(t("issue.failedLoadProjectDetail"));
            // Fallback: pakai data list my-projects agar konteks project tidak hilang.
            const fallbackMembers: UserMember[] = (Array.isArray(project.members) ? project.members : [])
                .map((m: any) => {
                    const ref = extractUserRef(m);
                    if (!ref) return null;
                    return {
                        user_id: ref.user_id,
                        role: typeof m?.role === "string" ? m.role : "developer",
                        ...(ref.name ? { name: ref.name } : {}),
                    };
                })
                .filter(Boolean) as UserMember[];
            const fallbackData: Project = {
                id: project.id,
                slug_url: project.slug_url ?? undefined,
                name: project.name,
                description: project.description ?? "",
                creator_id: project.creator_id,
                members: fallbackMembers,
                labels: [],
                board: { name: "Default Board", lists: defaultBoardLists() },
            };
            setFormData(fallbackData);
            lastSavedRef.current = cloneProject(fallbackData);
            loadedFromServerRef.current = false;
            setViewMode(nextView);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNewProject = () => {
        setIsReadOnly(false);
        setSelectedProject(null);
        const initial: Project = {
            name: "",
            description: "",
            creator_id: loggedUser?.has_creator?.id ?? 0,
            members: [],
            labels: [],
            board: {
                name: "Sprint 1",
                lists: defaultBoardLists(),
            }
        };
        formSnapshotRef.current = cloneProject(initial);
        loadedFromServerRef.current = false;
        setFormData(initial);
        setViewMode('FORM');
    };

    const handleEditWorkspace = () => {
        if (!selectedProject) return;
        formSnapshotRef.current = cloneProject(formData);
        setIsReadOnly(false);
        setViewMode('FORM');
    };

    // Autosave perubahan board/tabel: PUT dengan payload yang sama persis
    // dengan POST create. Gagal → toast + kembalikan ke snapshot tersimpan.
    const persistProject = async (next: Project) => {
        const projectId = selectedProject?.id;
        if (!projectId || !loadedFromServerRef.current) return;
        try {
            await Put(`projects/${projectId}`, buildProjectPayload(next));
            lastSavedRef.current = cloneProject(next);
        } catch (error) {
            console.error("Failed to autosave project:", error);
            toast.error(t("issue.failedSaveProject"));
            if (lastSavedRef.current) {
                setFormData(cloneProject(lastSavedRef.current));
            }
        }
    };

    const handleSubmit = async () => {
        const columnNames = formData.board.lists.map((l) => l.name.trim());
        if (columnNames.length === 0 || columnNames.some((n) => !n)) {
            toast.error(t("issue.columnNameRequired"));
            return;
        }
        if (new Set(columnNames.map((n) => n.toLowerCase())).size !== columnNames.length) {
            toast.error(t("issue.columnNameDuplicate"));
            return;
        }
        try {
            const payload = buildProjectPayload(formData);
            if (selectedProject?.id) {
                await Put(`projects/${selectedProject.id}`, payload);
                toast.success(t("issue.projectUpdatedSuccess"));
            } else {
                await Post("projects", payload);
                toast.success(t("issue.projectCreatedSuccess"));
            }
            lastSavedRef.current = cloneProject(payload);
            loadedFromServerRef.current = true;
            formSnapshotRef.current = null;
            if (selectedProject) {
                await fetchProjects();
                await handleSelectProject(selectedProject);
            } else {
                await fetchProjects();
                setViewMode('TABLE');
            }
        } catch (error) {
            toast.error(t("issue.failedSaveProject"));
        }
    };

    return (
        <div className={`fixed inset-0 top-[65px] left-0 ${collapse ? 'md:left-[280px]' : 'md:left-[65px]'} bg-white flex transition-all duration-300 overflow-hidden`}>
            <WorkspaceSidebar
                projects={projects}
                selectedProject={selectedProject}
                onSelect={(p: ApiProject) => { handleSelectProject(p, viewMode === 'BOARD' ? 'BOARD' : 'TABLE'); setMobileSidebarOpen(false); }}
                mobileOpen={mobileSidebarOpen}
                onCloseMobile={() => setMobileSidebarOpen(false)}
            />
            
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <WorkspaceHeader
                    project={selectedProject || formData}
                    onAddIssue={handleCreateNewProject}
                    onEditWorkspace={handleEditWorkspace}
                    editDisabled={loading}
                    viewMode={viewMode}
                    setViewMode={setViewMode}
                    onCancel={() => setViewMode('BOARD')}
                    onSave={handleSubmit}
                    onOpenSidebar={() => setMobileSidebarOpen(true)}
                />
                
                <div className="flex-1 overflow-hidden flex flex-col">
                    {loading ? (
                         <div className="flex items-center justify-center h-full gap-3 text-slate-400">
                             <Icon icon="mdi:loading" className="animate-spin" width={24} />
                             <span className="font-bold">{t("issue.syncing")}</span>
                         </div>
                    ) : (
                        viewMode === 'FORM' ? (
                            <ProjectFormSection
                                formData={formData}
                                setFormData={setFormData}
                                isReadOnly={isReadOnly}
                                setViewMode={setViewMode}
                                onCancel={() => {
                                    if (formSnapshotRef.current) {
                                        setFormData(cloneProject(formSnapshotRef.current));
                                    }
                                    setViewMode('TABLE');
                                }}
                                handleSubmit={handleSubmit}
                                users={users}
                            />
                        ) : viewMode === 'TABLE' ? (
                            <TableSection
                                formData={formData}
                                setFormData={setFormData}
                                readOnly={isReadOnly}
                                users={users}
                                loggedUserId={loggedUser?.id}
                                onPersist={persistProject}
                            />
                        ) : (
                            <BoardSection
                                formData={formData}
                                setFormData={setFormData}
                                readOnly={isReadOnly}
                                users={users}
                                loggedUserId={loggedUser?.id}
                                onPersist={persistProject}
                            />
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default IssueManagement;
