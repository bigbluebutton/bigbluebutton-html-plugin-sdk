import { GraphqlResponseWrapper } from '../../../../core';

export interface Camera {
  streamId: string;
}

export interface CurrentUserData {
  userId: string;
  extId: string;
  name: string;
  nameSortable: string;
  bot: boolean;
  /**
   * @deprecated use {@link isModerator} instead
   */
  role: string;
  avatar: string;
  color: string;
  isModerator: boolean;
  presenter: boolean;
  /** Whether the lock settings apply to the user, if a viewer: they never apply to a moderator */
  locked: boolean;
  raiseHand: boolean;
  /** Null when the user has no reaction; cleared when the reaction expires */
  reactionEmoji: string | null;
  cameras: Camera[];
}

export type UseCurrentUserFunction = () => GraphqlResponseWrapper<CurrentUserData> | undefined;
