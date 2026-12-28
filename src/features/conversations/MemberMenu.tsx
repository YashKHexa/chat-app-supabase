import type { Conversation, Member, MemberRole } from '../../lib/types'
import { useRemoveMember, useSetRole } from './actions'

/** What the current user may do with another member. The database enforces the same rules. */
export function MemberMenu({ member, conversation }: { member: Member; conversation: Conversation }) {
  const remove = useRemoveMember(conversation.id)
  const setRole = useSetRole(conversation.id)
  const { user_id: userId, role, profile } = member
  const iAmOwner = conversation.my_role === 'owner'
  const iAmAdmin = conversation.my_role === 'admin'

  if (!iAmOwner && !(iAmAdmin && role === 'member')) return null
  return (
    <select
      aria-label={`Manage ${profile.display_name}`}
      className="h-9 rounded-lg border border-line bg-surface px-2 text-sm"
      value=""
      disabled={remove.isPending || setRole.isPending}
      onChange={({ target }) =>
        target.value === 'remove'
          ? remove.mutate(userId)
          : setRole.mutate({ userId, role: target.value as MemberRole })
      }
    >
      <option value="" disabled>
        Manage
      </option>
      {iAmOwner && role === 'member' && <option value="admin">Make admin</option>}
      {iAmOwner && role === 'admin' && <option value="member">Remove as admin</option>}
      <option value="remove">Remove from group</option>
    </select>
  )
}
