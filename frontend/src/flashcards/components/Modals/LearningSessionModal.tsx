import { useState, useEffect } from "react";
import type { JSX } from "react";
import { Box } from "@mui/material";
import { StyledPagination, StyledPaginationItem } from "./LearningSessionModal.styles";
import apiClient from "@/_shared/clients/apiClient";
import { useAlertContext } from "@/_shared/store/AlertContext";
import type { Flashcard } from "@/flashcards/types";
import { StyledModal } from "@/flashcards/styles";
import FlashcardPaper from "./FlashcardPaper";
import type { FlashcardHandleCloseArgs } from "./types";

type LearningSessionModalProps = {
    open: boolean;
    setOpen: (open: boolean) => void;
};

/**
 * LearningSessionModal component for displaying a learning session modal.
 * @param {object} props
 * @param {Flashcard} props.flashcard - The flashcard data to be displayed in the modal.
 * @param {boolean} props.open - Flag indicating if modal is opened.
 * @param {function} props.setOpen - Setter for open flag.
 * @param {function} props.setRefreshTimestamp - Setter for refresh timestamp.
 */
const LearningSessionModal = ({
    open,
    setOpen,
}: LearningSessionModalProps): JSX.Element => {
    const { setAlert } = useAlertContext();
    const [cardReversed, setCardReversed] = useState(false);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);

    /**
     * Fetches objects list from API.
     */
    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await apiClient.get('/flashcards/learning_session/');
                setFlashcards(response.data);
            } catch {
                setAlert({
                    type: 'error',
                    message: `Failed to load Flashcards.`,
                });
            }
        };
        if (open) loadData();
    }, [open, setAlert]);

    /**
     * Handles closing the modal and resetting the state.
     */
    const handleCloseModal = () => {
        setCardReversed(false);
        setCurrentFlashcardIndex(0);
        setOpen(false);
    };

    /**
     * Handles closing the flashcard and moving to the next one or closing the modal if it's the last flashcard.
     */
    const handleCloseFlashcard = async (...args: FlashcardHandleCloseArgs) => {
        const [ratingChanged, newRating] = args;
        setCardReversed(false);
        if (currentFlashcardIndex < flashcards.length - 1) {
            if (ratingChanged === true && newRating != null) {
                // Update the rating of the current flashcard in the state
                setFlashcards(prevFlashcards => {
                    const updatedFlashcards = [...prevFlashcards];
                    updatedFlashcards[currentFlashcardIndex].rating = newRating;
                    return updatedFlashcards;
                });
            }
            setCurrentFlashcardIndex(currentFlashcardIndex + 1);
        } else {
            setCurrentFlashcardIndex(0);
            setOpen(false);
        }
    };

    return (
        <>
            {flashcards.length > 0 && (
                <StyledModal
                    open={open && flashcards.length > 0}
                    onClose={handleCloseModal}
                >
                    <Box>
                        <FlashcardPaper
                            flashcard={flashcards[currentFlashcardIndex]}
                            cardReversed={cardReversed}
                            setCardReversed={setCardReversed}
                            setRefreshTimestamp={() => { }}
                            handleClose={handleCloseFlashcard}
                        />
                        <StyledPagination
                            count={flashcards.length}
                            page={currentFlashcardIndex + 1}
                            boundaryCount={flashcards.length}
                            size="large"
                            onChange={(_, page) => {
                                setCurrentFlashcardIndex(page - 1);
                                setCardReversed(false);
                            }}
                            hidePrevButton
                            hideNextButton
                            renderItem={(item) => (
                                <StyledPaginationItem
                                    {...item}
                                    flashcardRating={item.page != null ? flashcards[item.page - 1].rating : null}
                                />
                            )}
                        />
                    </Box>

                </StyledModal>
            )}
        </>
    );
};

export default LearningSessionModal;
