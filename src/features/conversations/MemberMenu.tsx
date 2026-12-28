import { Ellipsis, Shield, ShieldOff, UserMinus } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { IconButton } from '@/components/IconButton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Conversation, Member } from '@/lib/types'
import { useRemoveMember, useSetRole } from './actions'

/** What the current user may do with another member. The database enforces the same rules. */
export function MemberMenu({
  member,
  conversation,
}: {
  member: Member
  conversation: Conversation
}) {
  const remove = useRemoveMember(conversation.id)
  const setRole = useSetRole(conversation.id)
  const [removing, setRemoving] = useState(false)
  const { user_id: userId, role, profile } = member
  const iAmOwner = conversation.my_role === 'owner'
  const iAmAdmin = conversation.my_role === 'admin'

  if (!iAmOwner && !(iAmAdmin && role === 'member')) return null
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={setRole.isPending}
          render={<IconButton label={`Manage ${profile.display_name}`} size="icon-sm" />}
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuGroup>
            {iAmOwner && role === 'member' && (
              <DropdownMenuItem onClick={() => setRole.mutate({ userId, role: 'admin' })}>
                <Shield />
                Make admin
              </DropdownMenuItem>
            )}
            {iAmOwner && role === 'admin' && (
              <DropdownMenuItem onClick={() => setRole.mutate({ userId, role: 'member' })}>
                <ShieldOff />
                Remove as admin
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant="destructive" onClick={() => setRemoving(true)}>
              <UserMinus />
              Remove from group
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        title={`Remove ${profile.display_name}?`}
        description="They will lose access to this group and its messages."
        action="Remove"
        open={removing}
        busy={remove.isPending}
        onConfirm={() => remove.mutate(userId, { onSettled: () => setRemoving(false) })}
        onClose={() => setRemoving(false)}
      />
    </>
  )
}
