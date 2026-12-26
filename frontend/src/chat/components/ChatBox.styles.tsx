import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/system';
import { StyledPaper } from '@/_shared/styles';
import { CHAT_PAGE_TOP_OFFSET_PX } from './ChatBox.utils';

export const ChatPageContainer = styled(Box)({
  height: `calc(100vh - ${CHAT_PAGE_TOP_OFFSET_PX}px)`,
});

export const ChatPagePaper = styled(StyledPaper)({
  width: '96%',
  maxWidth: 1600,
  height: 'calc(100% - 32px)',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  overflow: 'hidden',
});

export const ChatPanelLayout = styled(Box)(({ theme }) => ({
  display: 'flex',
  flex: 1,
  minHeight: 0,
  overflow: 'hidden',
  border: `3px solid ${theme.palette.primary.dark}`,
}));

export const ConversationListContainer = styled(Box)(({ theme }) => ({
  width: '38%',
  [theme.breakpoints.up('sm')]: {
    width: 280,
  },
  [theme.breakpoints.up('md')]: {
    width: 320,
  },
  flexShrink: 0,
  minWidth: 0,
  height: '100%',
  borderRight: `3px solid ${theme.palette.primary.dark}`,
}));

export const conversationListStyles: SxProps<Theme> = (theme) => ({
  width: '100%',
  height: '100%',
  backgroundColor: 'background.paper',
  '& .MuiChatConversationList-item': {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  '& .MuiChatConversationList-itemSelected': {
    backgroundColor: 'primary.light',
    color: 'primary.dark',
  },
  '& .MuiChatConversationList-itemTitle': {
    fontWeight: 700,
  },
});
