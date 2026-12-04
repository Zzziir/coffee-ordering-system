/**
 * The back office's page width. Admin screens are tables, filters and forms
 * that benefit from room, so they span the screen with a comfortable gutter,
 * capped only so rows stay scannable on ultra-wide monitors. Header, tabs,
 * page body and the sticky till footer all share it so their edges line up.
 */
export const ADMIN_CONTAINER = "mx-auto w-full max-w-[1760px] px-5 sm:px-6 lg:px-10";

/**
 * The top bar shared by every work screen (the staff board, the owner's branch
 * picker and the back office). Full width, with the wordmark 20px in from the
 * left (where the back office sidebar puts it) and the actions ending at the
 * back office's right gutter, so flipping between Staff and Admin leaves the
 * switch, the theme cord and Sign out exactly where they were.
 */
export const WORK_BAR = "flex h-16 w-full items-center justify-between gap-3 px-5 sm:px-6 lg:pl-5 lg:pr-10";

/** The right-hand cluster of the work bar; one spacing everywhere. */
export const WORK_ACTIONS = "flex items-center gap-2 sm:gap-3";
