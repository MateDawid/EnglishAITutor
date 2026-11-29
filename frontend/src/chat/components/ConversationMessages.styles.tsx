import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';
import { ChatMessageList } from '@mui/x-chat/ChatMessageList';

export const StyledChatMessageList = styled(ChatMessageList)(({ theme }) => ({
  '& .MuiChatMessage-bubble': {
    border: `1px solid ${theme.palette.primary.dark}`,
    borderRadius: 0,
  },
}));

export const EmptyMessageState = styled(Box)({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
  textAlign: 'center',
});
