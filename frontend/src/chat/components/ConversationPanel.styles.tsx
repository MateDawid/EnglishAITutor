import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { ChatComposer } from '@mui/x-chat/ChatComposer';
import {
  ChatConversation,
  ChatConversationTitle,
} from '@mui/x-chat/ChatConversation';

export const ConversationPanelRoot = styled(ChatConversation)({
  backgroundColor: 'background.paper',
});

export const ConversationHeaderContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2),
  borderBottom: `3px solid ${theme.palette.primary.dark}`,
}));

export const StyledConversationTitle = styled(ChatConversationTitle)({
  color: 'primary.main',
  fontFamily: '"Arial Black", sans-serif',
  fontWeight: 700,
});

export const StyledChatComposer = styled(ChatComposer)(({ theme }) => ({
  border: `1px solid ${theme.palette.primary.dark}`,
  borderRadius: 0,
  '& .MuiChatComposer-textArea': {
    color: theme.palette.primary.dark,
    fontFamily: '"Arial", sans-serif',
    '&::placeholder': {
      color: theme.palette.primary.dark,
      opacity: 0.6,
    },
  },
  '& .MuiChatComposer-sendButton': {
    borderRadius: 0,
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white,
    '&:hover': {
      backgroundColor: theme.palette.primary.dark,
    },
    '&.Mui-disabled': {
      backgroundColor: theme.palette.action.disabledBackground,
      color: theme.palette.action.disabled,
    },
  },
}));

export const ComposerToolbar = styled(Box)({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  minHeight: 32,
  marginTop: -4,
  paddingBottom: 0,
});

export const CharacterCounter = styled(Box)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontFamily: '"Arial", sans-serif',
  fontSize: '0.75rem',
}));
