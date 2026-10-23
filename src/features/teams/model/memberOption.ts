import type { MemberOption } from '../components/MemberMultiSelect';
import type { TeamMember } from '../types';

/** A squad member as a MemberMultiSelect option: name, photo and shirt number. */
export const memberOption = (member: TeamMember): MemberOption => ({
  id: member.id,
  name: member.displayName,
  photoUrl: member.photoUrl,
  shirtNumber: member.shirtNumber,
});
