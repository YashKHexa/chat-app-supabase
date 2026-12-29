import type { Database } from './database.types'

type Tables = Database['public']['Tables']

export type Profile = Tables['profiles']['Row']
export type PersonSummary = Pick<
  Profile,
  'id' | 'username' | 'display_name' | 'avatar_path' | 'hue'
>
export type MemberRole = Database['public']['Enums']['member_role']

/** One row of list_conversations(). The generated type cannot tell which columns may be null. */
export interface Conversation {
  id: string
  type: Database['public']['Enums']['conversation_type']
  title: string
  avatar_path: string | null
  /** The colour. Null when the other person deleted their account. */
  hue: number | null
  last_message_at: string
  my_role: MemberRole
  muted: boolean
  other_user_id: string | null
  other_username: string | null
  other_last_seen_at: string | null
  last_message_sender_id: string | null
  last_message_sender_name: string | null
  last_message_body: string | null
  last_message_attachments: number | null
  last_message_deleted: boolean
  unread_count: number
}

export interface Member {
  user_id: string
  role: MemberRole
  joined_at: string
  /** Everything up to these moments has reached them, or was read by them. */
  last_delivered_at: string
  last_read_at: string
  profile: PersonSummary
}

export interface Attachment {
  path: string
  name: string
  mime: string
  size: number
  width?: number
  height?: number
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string | null
  body: string
  attachments: Attachment[]
  created_at: string
  edited_at: string | null
  deleted_at: string | null
}
