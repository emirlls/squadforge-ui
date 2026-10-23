import { useTeamContext } from '../context';
import { MemberAvatar, type MemberAvatarSize } from './MemberAvatar';

/**
 * MemberAvatar for a squad member that a DTO names by team member id (polls, attendance, predictions): the photo
 * comes from the team page's squad and the fallback wears the team colour. Members who left show the fallback.
 */
export const SquadMemberAvatar = ({
  teamMemberId,
  name,
  shirtNumber,
  size = 'sm',
  className,
}: {
  teamMemberId: string;
  name: string;
  shirtNumber?: number | null;
  size?: MemberAvatarSize;
  className?: string;
}) => {
  const { team } = useTeamContext();
  return (
    <MemberAvatar
      name={name}
      photoUrl={team.members.find((member) => member.id === teamMemberId)?.photoUrl}
      shirtNumber={shirtNumber}
      color={team.primaryColor}
      size={size}
      className={className}
    />
  );
};
