import { PaperBack, CardBox, HeaderTypography, MeaningBox, MeaningTypography, StyledChip, WordBox } from "@/flashcards/styles";
import type { Flashcard } from "@/flashcards/types";
import type { JSX } from "react";
import type { FlashcardRatingValue } from "@/flashcards/constants";
import ExampleBox from "./ExampleBox";
import RatingBox from "./RatingBox";
import apiClient from "@/_shared/clients/apiClient";
import type { FlashcardHandleCloseArgs } from "./types";

type FlashcardBackProps = {
    flashcard: Flashcard;
    handleClose: (...args: FlashcardHandleCloseArgs) => void;
    setRefreshTimestamp: (timestamp: number | null) => void;
};

/**
 * Component for displaying the back of a flashcard, containing its meaning, example, and difficulty buttons.
 * 
 * @param {Flashcard} flashcard - The flashcard data to be displayed on the back of the flashcard.
 * @param {function} handleClose - Function to handle closing the flashcard back.
 * @returns {JSX.Element} The JSX element for the back of the flashcard.
 */
const FlashcardBack = ({ flashcard, handleClose, setRefreshTimestamp }: FlashcardBackProps): JSX.Element => {
    /**
     * Handles rating the flashcard with the given difficulty.
     *
     * @param rating - The difficulty rating to be applied to the flashcard.
     */
    const handleRate = async (rating: FlashcardRatingValue) => {
        try {
            const response = await apiClient.post(`/flashcards/${flashcard.id}/`, { rating: rating });
            if (response.status === 201 && response.data.rating_changed) {
                setRefreshTimestamp(Date.now());
            }
            handleClose(response.data.rating_changed, rating);
        } 
        catch (error) {
            console.error('Error rating the flashcard:', error);
            handleClose();
        }
    };
    
    return (
        <PaperBack>
            <CardBox>
                <WordBox>
                    <HeaderTypography variant="body2" gutterBottom>
                        {flashcard.word}
                    </HeaderTypography>
                    <StyledChip variant="outlined" color="primary" size="small" label={flashcard.part_of_speech} />
                </WordBox>
                <MeaningBox>
                    <MeaningTypography variant="body1" gutterBottom>
                        {flashcard.meaning}
                    </MeaningTypography>
                    {flashcard.example && (
                        <ExampleBox example={flashcard.example} />
                    )}
                </MeaningBox>
                <RatingBox handleRate={handleRate} />
            </CardBox>
        </PaperBack>
    )
}

export default FlashcardBack;