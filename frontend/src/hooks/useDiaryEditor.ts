import { useCallback, useEffect, useRef, useState } from 'react';
import { services } from '../services';
import type { Diary } from '../types';
import { DiaryServiceError } from '../services/diary/DiaryApiService';

interface UseDiaryEditorResult {
  isEditing: boolean;
  draftContent: string;
  isSaving: boolean;
  isSaved: boolean;
  saveError: string | null;
  validationError: string | null;
  saveNotice: string | null;
  isDeleteDialogOpen: boolean;
  isDeleting: boolean;
  deleteError: string | null;
  draftReflection: string;
  updateReflection: (value: string) => void;
  startEditing: () => void;
  cancelEditing: () => void;
  updateDraft: (content: string) => void;
  save: () => Promise<void>;
  requestDelete: () => void;
  cancelDelete: () => void;
  confirmDelete: () => Promise<void>;
}

export function useDiaryEditor(
  diary: Diary | null,
  onDiarySaved: (diary: Diary) => void,
  onDiaryDeleted: () => void,
  initiallySaved = false,
): UseDiaryEditorResult {
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState(diary?.content ?? '');
  const [draftReflection, setDraftReflection] = useState(
    diary?.reflection ?? '',
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(initiallySaved);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const currentDiaryIdRef = useRef(diary?.id ?? null);
  const savedDiaryIdRef = useRef(initiallySaved ? diary?.id ?? null : null);
  const isSavingRef = useRef(false);
  const isDeletingRef = useRef(false);

  useEffect(() => {
    const nextDiaryId = diary?.id ?? null;
    if (currentDiaryIdRef.current === nextDiaryId) return;

    currentDiaryIdRef.current = nextDiaryId;
    if (initiallySaved && nextDiaryId) savedDiaryIdRef.current = nextDiaryId;
    setIsEditing(false);
    setDraftContent(diary?.content ?? '');
    setDraftReflection(diary?.reflection ?? '');
    setIsSaved(savedDiaryIdRef.current === nextDiaryId);
    setSaveError(null);
    setValidationError(null);
    setSaveNotice(null);
    setIsDeleteDialogOpen(false);
    setDeleteError(null);
  }, [diary?.content, diary?.reflection, diary?.id, initiallySaved]);

  const startEditing = useCallback(() => {
    if (!diary) return;
    setDraftContent(diary.content);
    setDraftReflection(diary.reflection ?? '');
    setIsEditing(true);
    setSaveError(null);
    setValidationError(null);
    setSaveNotice(null);
  }, [diary]);

  const cancelEditing = useCallback(() => {
    setDraftContent(diary?.content ?? '');
    setIsEditing(false);
    setSaveError(null);
    setValidationError(null);
  }, [diary]);

  const updateDraft = useCallback((content: string) => {
    setDraftContent(content);
    setSaveError(null);
    setValidationError(null);
  }, []);

  const updateReflection = useCallback((value: string) => {
    setDraftReflection(value.replace(/[\r\n]+/g, ' '));
    setSaveError(null);
    setValidationError(null);
    setSaveNotice(null);
  }, []);

    const save = useCallback(async () => {
    if (!diary || isSavingRef.current) return;

    const content = (
      isEditing ? draftContent : diary.content
    ).trim();

    const reflection = draftReflection.trim();

    if (!content) {
      setValidationError('일기 내용을 입력해 주세요.');
      return;
    }

    if (Array.from(reflection).length > 200) {
      setValidationError('한줄평은 200자 이내로 입력해 주세요.');
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError(null);
    setValidationError(null);
    setSaveNotice(null);

    try {
      const savedDiary = isSaved
        ? await services.diary.updateDiary(
            diary.id,
            content,
            reflection,
          )
        : await services.diary.createDiary({
            date: diary.date,
            content,
            reflection,
          });

      savedDiaryIdRef.current = savedDiary.id;
      onDiarySaved(savedDiary);

      setIsSaved(true);
      setDraftContent(savedDiary.content);
      setDraftReflection(savedDiary.reflection ?? '');
      setIsEditing(false);
      setSaveNotice('일기가 저장되었습니다.');
    } catch (error) {
      setSaveError(
        error instanceof DiaryServiceError
          ? error.message
          : '일기를 저장하지 못했습니다. 다시 시도해 주세요.',
      );
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  }, [
    diary,
    draftContent,
    draftReflection,
    isEditing,
    isSaved,
    onDiarySaved,
  ]);

  const requestDelete = useCallback(() => {
    setDeleteError(null);
    setIsDeleteDialogOpen(true);
  }, []);

  const cancelDelete = useCallback(() => {
    if (isDeletingRef.current) return;
    setIsDeleteDialogOpen(false);
    setDeleteError(null);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!diary || isDeletingRef.current) return;

    isDeletingRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await services.diary.deleteDiary(diary.id);
      setIsDeleteDialogOpen(false);
      onDiaryDeleted();
    } catch (error) {
      setDeleteError(error instanceof DiaryServiceError ? error.message : '일기를 삭제하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  }, [diary, onDiaryDeleted]);

  return {
    isEditing,
    draftContent,
    isSaving,
    isSaved,
    saveError,
    validationError,
    saveNotice,
    isDeleteDialogOpen,
    isDeleting,
    deleteError,
    draftReflection,
    startEditing,
    cancelEditing,
    updateDraft,
    save,
    requestDelete,
    cancelDelete,
    confirmDelete,
    updateReflection,
  };
}
