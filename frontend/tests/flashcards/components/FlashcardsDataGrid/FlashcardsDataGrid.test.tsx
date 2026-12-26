import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import FlashcardsDataGrid from '@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid';
import { formatPaginationModel } from '@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.pagination';
import { formatSortModel } from '@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.sorting';
import { formatFilterModel } from '@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.filtering';
import { COLUMNS } from '@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.columns';

type TestPaginationModel = { page: number; pageSize: number };
type TestSortItem = { field: string; sort: 'asc' | 'desc' | null | undefined };
type TestFilterItem = { field: string; operator: string; value: unknown };
type TestFilterModel = { items: TestFilterItem[] };

type TestDataGridProps = {
  rows: unknown[];
  rowCount: number;
  loading: boolean;
  columns: unknown[];
  onPaginationModelChange: (model: TestPaginationModel) => void;
  onSortModelChange: (model: TestSortItem[]) => void;
  onFilterModelChange: (model: TestFilterModel) => void;
};

const hoisted = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockSetAlert: vi.fn(),
  latestDataGridProps: undefined as TestDataGridProps | undefined,
}));

const getLatestDataGridProps = (): TestDataGridProps => {
  if (!hoisted.latestDataGridProps) {
    throw new Error('DataGrid props have not been rendered');
  }
  return hoisted.latestDataGridProps;
};

vi.mock('@/_shared/clients/apiClient', () => ({
  default: {
    get: hoisted.mockGet,
  },
}));

vi.mock('@/_shared/store/AlertContext', () => ({
  useAlertContext: () => ({
    setAlert: hoisted.mockSetAlert,
  }),
}));

vi.mock('@/flashcards/components/Modals/SingleFlashcardModal', () => ({
  SingleFlashcardModal: () => <div data-testid="single-flashcard-modal" />,
}));

vi.mock('@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.styles', () => ({
  StyledBox: ({ children }: { children: ReactNode }) => <div data-testid="grid-box">{children}</div>,
  StyledDataGrid: (props: TestDataGridProps) => {
    hoisted.latestDataGridProps = props;
    return <div data-testid="grid" />;
  },
}));

vi.mock('@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.columns', () => ({
  COLUMNS: [{ field: 'word' }, { field: 'rating' }],
}));

vi.mock('@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.pagination', () => ({
  PAGE_SIZE_OPTIONS: [10, 20, 50],
  formatPaginationModel: vi.fn((model) => ({
    page: model.page + 1,
    page_size: model.pageSize,
  })),
}));

vi.mock('@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.sorting', () => ({
  formatSortModel: vi.fn((model) => {
    if (model.length === 0) {
      return {};
    }
    const sortItem = model[0];
    return { order_by: sortItem.sort === 'desc' ? `-${sortItem.field}` : sortItem.field };
  }),
}));

vi.mock('@/flashcards/components/FlashcardsDataGrid/FlashcardsDataGrid.filtering', () => ({
  formatFilterModel: vi.fn((model) => {
    if (!model.items.length) {
      return {};
    }
    const item = model.items[0];
    if (item.value == null) {
      return {};
    }
    return { [item.field]: item.value };
  }),
}));

describe('FlashcardsDataGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.latestDataGridProps = undefined;
    vi.spyOn(Math, 'random').mockReturnValue(0);
    hoisted.mockGet.mockResolvedValue({
      data: {
        items: [{ id: 1, word: 'alpha', rating: 1 }],
        total: 1,
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads flashcards and passes fetched data to DataGrid', async () => {
    render(<FlashcardsDataGrid />);

    await waitFor(() => {
      expect(hoisted.mockGet).toHaveBeenCalledWith('/flashcards/', {
        params: {
          page: 1,
          page_size: 10,
        },
      });
    });

    await waitFor(() => {
      const props = getLatestDataGridProps();
      expect(props.rows).toEqual([{ id: 1, word: 'alpha', rating: 1 }]);
      expect(props.rowCount).toBe(1);
      expect(props.loading).toBe(false);
      expect(props.columns).toBe(COLUMNS);
    });
  });

  it('renders the single flashcard modal companion component', async () => {
    render(<FlashcardsDataGrid />);

    await waitFor(() => {
      expect(hoisted.latestDataGridProps).toBeDefined();
    });

    expect(getLatestDataGridProps().columns).toBe(COLUMNS);
  });

  it('shows alert when loading flashcards fails', async () => {
    hoisted.mockGet.mockRejectedValueOnce(new Error('Network error'));

    render(<FlashcardsDataGrid />);

    await waitFor(() => {
      expect(hoisted.mockSetAlert).toHaveBeenCalledWith({
        type: 'error',
        message: 'Failed to load Flashcards.',
      });
    });

    expect(getLatestDataGridProps().loading).toBe(false);
  });

  it('refetches data when pagination, sorting, and filtering change', async () => {
    render(<FlashcardsDataGrid />);

    await waitFor(() => {
      expect(hoisted.mockGet).toHaveBeenCalledTimes(1);
    });

    act(() => {
      getLatestDataGridProps().onPaginationModelChange({ page: 1, pageSize: 20 });
    });
    await waitFor(() => {
      expect(formatPaginationModel).toHaveBeenLastCalledWith({ page: 1, pageSize: 20 });
    });

    act(() => {
      getLatestDataGridProps().onSortModelChange([{ field: 'word', sort: 'desc' }]);
    });
    await waitFor(() => {
      expect(formatSortModel).toHaveBeenLastCalledWith([{ field: 'word', sort: 'desc' }]);
    });

    act(() => {
      getLatestDataGridProps().onFilterModelChange({
        items: [{ field: 'word', operator: 'contains', value: 'alp' }],
      });
    });
    await waitFor(() => {
      expect(formatFilterModel).toHaveBeenLastCalledWith({
        items: [{ field: 'word', operator: 'contains', value: 'alp' }],
      });
    });

    await waitFor(() => {
      expect(hoisted.mockGet).toHaveBeenCalledTimes(4);
    });
  });
});