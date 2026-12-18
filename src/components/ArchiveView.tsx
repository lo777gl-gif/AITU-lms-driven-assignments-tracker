import React, { useState, useMemo } from 'react';
import { Quest, Skill } from '../types';
import { QUEST_RANKS, getRecurrenceDescription } from '../utils/levelMath';
import { formatToAstanaTime } from '../utils/icsParser';
import {
  Archive,
  ArchiveRestore,
  Search,
  Edit3,
  Trash2,
  Repeat,
  Clock,
  Coins,
  CheckCircle2,
  XCircle,
  CheckSquare,
  Square,
  X,
} from 'lucide-react';

interface ArchiveViewProps {
  archivedQuests: Quest[];
  skills: Skill[];
  onRestoreQuest: (questId: string) => void;
  onOpenEditModal: (quest: Quest) => void;
  onDeleteQuest: (questId: string) => void;
  onBulkDeleteQuests: (questIds: string[]) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  archivedQuests,
  skills,
  onRestoreQuest,
  onOpenEditModal,
  onDeleteQuest,
  onBulkDeleteQuests,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showConfirmBulkDelete, setShowConfirmBulkDelete] = useState(false);

  const filteredArchived = useMemo(() => {
    if (!searchQuery.trim()) return archivedQuests;
    const qLower = searchQuery.toLowerCase();
    return archivedQuests.filter((q) =>
      `${q.cleanTitle} ${q.courseName} ${q.description}`.toLowerCase().includes(qLower)
    );
  }, [archivedQuests, searchQuery]);

  const formatArchivedDate = (iso?: string) => {
    if (!iso) return '';
    const ts = Date.parse(iso);
    if (isNaN(ts)) return '';
    return formatToAstanaTime(ts);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setShowConfirmBulkDelete(false);
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredArchived.map((q) => q.id);
    const allSelected =
      filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
    setShowConfirmBulkDelete(false);
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedIds([]);
    setShowConfirmBulkDelete(false);
  };

  const handleConfirmBulkDelete = () => {
    if (selectedIds.length === 0) return;
    onBulkDeleteQuests(selectedIds);
    exitSelectionMode();
  };

  const allFilteredSelected =
    filteredArchived.length > 0 &&
    filteredArchived.every((q) => selectedIds.includes(q.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-main)] flex items-center gap-2">
            <Archive className="w-6 h-6 text-[var(--accent-primary)]" />
            <span>Архив заданий</span>
            <span
              className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border text-[var(--text-muted)]"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              {archivedQuests.length}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Отложенные и временно скрытые задания. Они не мешают основному списку и могут быть возвращены в любой момент.
          </p>
        </div>

        {archivedQuests.length > 0 && (
          <button
            type="button"
            onClick={() => (selectionMode ? exitSelectionMode() : setSelectionMode(true))}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              selectionMode
                ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                : 'text-[var(--text-main)] hover:border-[var(--accent-primary)]'
            }`}
            style={
              !selectionMode
                ? { backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }
                : undefined
            }
          >
            {selectionMode ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Завершить выбор</span>
              </>
            ) : (
              <>
                <CheckSquare className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>Массовое удаление</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Bulk action bar in Archive */}
      {selectionMode && archivedQuests.length > 0 && (
        <div
          className="rounded-2xl border p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent-primary)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs sm:text-sm font-bold text-[var(--text-main)] font-mono">
              Выбрано: {selectedIds.length}
            </span>

            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold border text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-hover)' }}
            >
              {allFilteredSelected ? 'Снять выделение' : `Выбрать все (${filteredArchived.length})`}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showConfirmBulkDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-red-500">
                  Удалить {selectedIds.length} навсегда?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmBulkDelete}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Да, удалить
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmBulkDelete(false)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] border hover:text-[var(--text-main)] cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  Отмена
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => setShowConfirmBulkDelete(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Удалить выбранные ({selectedIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={exitSelectionMode}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--text-muted)] border hover:text-[var(--text-main)] cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  Отмена
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Search bar when archive is not empty */}
      {archivedQuests.length > 0 && (
        <div
          className="rounded-2xl border p-3.5 sm:p-4 shadow-sm"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Поиск в архиве по названию или курсу..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-20 py-2 text-xs sm:text-sm rounded-xl border bg-transparent text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                Очистить
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {archivedQuests.length === 0 ? (
        <div
          className="rounded-2xl border p-12 text-center"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <Archive className="w-12 h-12 mx-auto text-[var(--text-muted)] opacity-40 mb-3" />
          <h3 className="font-bold text-base text-[var(--text-main)]">Архив пока пуст</h3>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mt-1.5">
            Чтобы убрать задание на хранение, откройте его редактирование (иконка карандаша) и нажмите «В архив». Вы сможете вернуть его в работу в любое время.
          </p>
        </div>
      ) : filteredArchived.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-10 h-10 mx-auto text-[var(--text-muted)] opacity-40 mb-2" />
          <h3 className="font-bold text-sm text-[var(--text-main)]">Ничего не найдено</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            По запросу «{searchQuery}» в архиве нет заданий.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredArchived.map((quest) => {
            const rankInfo = QUEST_RANKS[quest.difficulty] || QUEST_RANKS['A'];
            const questPoints = quest.points || rankInfo.points;
            const recurrenceText = getRecurrenceDescription(quest);
            const linkedSkill = skills.find((s) => s.id === quest.linkedSkillId);
            const archivedDateText = formatArchivedDate(quest.archivedAt);
            const isSelected = selectedIds.includes(quest.id);

            return (
              <div
                key={quest.id}
                onClick={selectionMode ? () => toggleSelect(quest.id) : undefined}
                className={`rounded-xl border transition-all ${
                  selectionMode ? 'cursor-pointer select-none hover:border-[var(--accent-primary)]' : ''
                } ${selectionMode && isSelected ? 'ring-1 ring-[var(--accent-primary)]' : ''}`}
                style={{
                  backgroundColor:
                    selectionMode && isSelected ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                  borderColor:
                    selectionMode && isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  {/* Left: Checkbox + Info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {selectionMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(quest.id);
                        }}
                        className="shrink-0 p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-[var(--accent-primary)]" />
                        ) : (
                          <Square className="w-5 h-5 text-[var(--text-muted)]" />
                        )}
                      </button>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1 text-xs">
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold leading-none"
                          style={{
                            backgroundColor: rankInfo.badgeBg,
                            color: rankInfo.badgeText,
                          }}
                        >
                          {quest.difficulty}
                        </span>

                        <span className="font-medium text-[var(--accent-primary)] truncate max-w-[180px] sm:max-w-[260px]">
                          {quest.courseName || 'Общее'}
                        </span>

                        {quest.isRecurring && recurrenceText && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border font-medium text-purple-600 dark:text-purple-400 border-purple-500/30 bg-purple-500/10">
                            <Repeat className="w-2.5 h-2.5" />
                            <span>{recurrenceText}</span>
                          </span>
                        )}

                        {quest.isCompleted && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>Сдано</span>
                          </span>
                        )}

                        {quest.isFailed && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold text-red-500 bg-red-500/10 border border-red-500/20">
                            <XCircle className="w-2.5 h-2.5" />
                            <span>Не выполнено</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-sm sm:text-base leading-snug truncate text-[var(--text-main)]">
                        {quest.cleanTitle || quest.summary}
                      </h3>

                      {quest.description && (
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                          {quest.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)] font-mono mt-1.5">
                        {!quest.isRecurring && quest.localDeadline && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{quest.localDeadline}</span>
                          </span>
                        )}

                        {linkedSkill && (
                          <>
                            {!quest.isRecurring && quest.localDeadline && <span aria-hidden="true">·</span>}
                            <span style={{ color: linkedSkill.color }}>{linkedSkill.name}</span>
                          </>
                        )}

                        {archivedDateText && (
                          <>
                            {((!quest.isRecurring && quest.localDeadline) || linkedSkill) && <span aria-hidden="true">·</span>}
                            <span>В архиве с {archivedDateText}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Points + Restore + Edit + Delete */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <div
                      className="px-2.5 py-1 rounded-lg border font-mono font-bold text-xs shrink-0 flex items-center gap-1"
                      style={{
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        borderColor: 'rgba(245, 158, 11, 0.3)',
                        color: '#d97706',
                      }}
                    >
                      <Coins className="w-3 h-3" />
                      <span>+{questPoints} б.</span>
                    </div>

                    {!selectionMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => onRestoreQuest(quest.id)}
                          title="Вернуть задание из архива в активный список"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all active:scale-95 shadow-sm cursor-pointer"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" />
                          <span>Вернуть</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenEditModal(quest)}
                          title="Редактировать задание"
                          className="p-1.5 rounded-lg border text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {confirmDeleteId === quest.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteQuest(quest.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              Да
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1 rounded-lg text-[10px] text-[var(--text-muted)] border hover:text-[var(--text-main)] cursor-pointer"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(quest.id)}
                            title="Удалить навсегда"
                            className="p-1.5 rounded-lg border text-[var(--text-muted)] hover:text-red-400 hover:border-red-400 transition-colors cursor-pointer"
                            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
