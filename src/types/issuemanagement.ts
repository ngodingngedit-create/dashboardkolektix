export interface UserMember {
  user_id: number;
  role: string;
  name?: string;
}

export interface Label {
  key: string;
  name: string;
  color: string;
}

export interface Comment {
  id?: number;
  user_id: number;
  comment: string;
  name?: string;
}

export interface Issue {
  id?: number;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  assignees: number[];
  labels: string[]; // array of label keys
  comments: Comment[];
}

export interface BoardList {
  name: string;
  position: number;
  issues: Issue[];
}

export interface Board {
  name: string;
  lists: BoardList[];
}

export interface Project {
  id?: number;
  slug_url?: string;
  name: string;
  description: string;
  creator_id: number;
  members: UserMember[];
  labels: Label[];
  board: Board;
}

// --- Bentuk respons GET my-projects (paginated: data.data[]) ---
export interface ApiProjectMemberUser {
  id: number;
  name?: string | null;
}

export interface ApiProjectMember {
  id?: number;
  project_id?: number;
  user_id: number;
  role: string;
  has_user?: ApiProjectMemberUser | null;
  user?: ApiProjectMemberUser | null;
}

export interface ApiProject {
  id: number;
  creator_id: number;
  slug_url?: string | null;
  slug?: string | null;
  name: string;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  boards_count?: number;
  members_count?: number;
  issues_count?: number;
  members?: ApiProjectMember[];
}
