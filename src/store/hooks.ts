import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './store';
import type { TypedUseSelectorHook } from 'react-redux';

// useDispatch uchun typed versiya
export const useAppDispatch = () => useDispatch<AppDispatch>();
// useSelector uchun typed versiya
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
