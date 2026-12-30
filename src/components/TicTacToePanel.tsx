import { RotateCcw } from 'lucide-react';
import type { Language, TicTacToeState } from '../types/chat';

interface TicTacToePanelProps {
  lang: Language;
  game: TicTacToeState | null;
  connected: boolean;
  onStartGame: () => void;
  onMove: (index: number) => void;
  onRematch: () => void;
}

export function TicTacToePanel({
  lang,
  game,
  connected,
  onStartGame,
  onMove,
  onRematch,
}: TicTacToePanelProps) {
  if (!game || !game.active) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#171226]/10 bg-[#F8F7FC] px-6 py-10 text-center dark:border-[#F4F1FA]/10 dark:bg-[#181228]">
        <div className="grid grid-cols-3 gap-1.5 opacity-60">
          {['X', '', 'O', '', 'X', '', 'O', '', ''].map((mark, i) => (
            <div
              key={i}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[#171226]/15 font-display text-base font-bold text-[#171226] dark:border-[#F4F1FA]/15 dark:text-[#F4F1FA]"
            >
              {mark}
            </div>
          ))}
        </div>
        <h4 className="mt-5 font-display text-lg font-bold text-[#171226] dark:text-[#F4F1FA]">
          {lang === 'bn' ? 'টিক-ট্যাক-টো' : 'Tic-Tac-Toe'}
        </h4>
        <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-[#655D7A] dark:text-[#9A90B3]">
          {lang === 'bn'
            ? 'চ্যাটের মাঝেই এক রাউন্ড খেলুন। দুজনের বোর্ডই সঙ্গে সঙ্গে সিঙ্ক হয়।'
            : 'Play a quick live match inside your chat. Moves sync instantly for both strangers.'}
        </p>
        <button
          type="button"
          disabled={!connected}
          onClick={onStartGame}
          className="mt-5 rounded-lg bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start game'}
        </button>
      </div>
    );
  }

  const isMyTurn = !game.winner && game.turn === game.mySymbol;
  let statusText = isMyTurn
    ? lang === 'bn'
      ? `আপনার চাল (${game.mySymbol})`
      : `Your turn (${game.mySymbol})`
    : lang === 'bn'
      ? `বন্ধুর চাল (${game.turn})`
      : `Stranger's turn (${game.turn})`;

  if (game.winner === 'draw') {
    statusText = lang === 'bn' ? 'এই রাউন্ডটি ড্র হয়েছে।' : 'It ended in a draw.';
  } else if (game.winner === game.mySymbol) {
    statusText = lang === 'bn' ? 'আপনি এই রাউন্ডে জিতেছেন!' : 'You won this round.';
  } else if (game.winner) {
    statusText = lang === 'bn' ? 'এই রাউন্ডে অপরিচিত বন্ধু জিতেছেন।' : 'Stranger won this round.';
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-[#655D7A] dark:text-[#9A90B3]">
        <span>
          {lang === 'bn' ? 'আপনার প্রতীক ' : 'You play '}
          <strong className="font-semibold text-[#171226] dark:text-[#F4F1FA]">
            {game.mySymbol}
          </strong>
        </span>
        <span className="font-mono tabular-nums">
          {game.score.me} W · {game.score.draws} D · {game.score.stranger} L
        </span>
      </div>

      <p
        className={`text-sm font-semibold ${
          game.winner === game.mySymbol
            ? 'text-violet-700 dark:text-fuchsia-300'
            : isMyTurn
              ? 'text-[#171226] dark:text-[#F4F1FA]'
              : 'text-[#655D7A] dark:text-[#9A90B3]'
        }`}
      >
        {statusText}
      </p>

      <div
        role="grid"
        aria-label="Tic-Tac-Toe board"
        className="grid grid-cols-3 gap-2 rounded-xl border border-[#171226]/10 bg-[#ECE7F6] p-2.5 dark:border-[#F4F1FA]/10 dark:bg-[#1B142B]"
      >
        {game.board.map((cell, index) => {
          const isWinning = game.winningLine?.includes(index);
          const canClick = connected && isMyTurn && cell === null && !game.winner;
          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              disabled={!canClick}
              onClick={() => onMove(index)}
              aria-label={`Cell ${index + 1}${cell ? ` ${cell}` : ''}`}
              className={`flex aspect-square items-center justify-center rounded-lg border font-display text-3xl font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${
                isWinning
                  ? 'border-violet-700 bg-gradient-to-br from-violet-700 to-fuchsia-600 text-white'
                  : 'border-[#171226]/10 bg-white text-[#171226] dark:border-[#F4F1FA]/10 dark:bg-[#241B38] dark:text-[#F4F1FA]'
              } ${
                canClick
                  ? 'cursor-pointer hover:border-violet-500/70 hover:bg-violet-50 dark:hover:border-fuchsia-400/60 dark:hover:bg-[#2D2246]'
                  : 'cursor-default'
              }`}
            >
              {cell === 'X' && (
                <span className={isWinning ? '' : 'text-violet-700 dark:text-violet-300'}>X</span>
              )}
              {cell === 'O' && (
                <span className={isWinning ? '' : 'text-fuchsia-600 dark:text-pink-400'}>O</span>
              )}
            </button>
          );
        })}
      </div>

      {game.winner && (
        <button
          type="button"
          disabled={!connected}
          onClick={onRematch}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#171226]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#171226] transition-colors hover:bg-violet-50 disabled:opacity-45 dark:border-[#F4F1FA]/15 dark:bg-[#1E1730] dark:text-[#F4F1FA] dark:hover:bg-[#292040] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'bn' ? 'আবার খেলুন' : 'Play again'}</span>
        </button>
      )}
    </div>
  );
}
