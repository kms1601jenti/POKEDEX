'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Score {
  id: number;
  playerName: string;
  score: number;
  totalQuestions: number;
  createdAt: string;
}

export default function Leaderboard() {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalScores, setTotalScores] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    const fetchScores = async () => {
      try {
        setLoading(true);
        const offset = (currentPage - 1) * itemsPerPage;
        const response = await fetch(
          `/api/scores?limit=${itemsPerPage}&offset=${offset}`
        );
        const data = await response.json();
        setScores(data.scores);
        setTotalScores(data.total);
      } catch (error) {
        console.error('Error fetching scores:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchScores();
  }, [currentPage]);

  const totalPages = Math.ceil(totalScores / itemsPerPage);

  const getMedalEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '  ';
  };

  const getAccuracyPercentage = (score: number, total: number) => {
    return Math.round((score / total) * 100);
  };

  if (loading && scores.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 flex items-center justify-center">
        <div className="text-white text-3xl font-bold drop-shadow-lg">
          리더보드를 불러오는 중입니다...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="text-white text-xl font-bold hover:opacity-80 transition-opacity"
          >
            ← 돌아가기
          </Link>
          <h1 className="text-4xl font-bold text-white drop-shadow-lg flex-1 text-center">
            🏆 리더보드
          </h1>
          <div className="w-32"></div>
        </div>

        {/* 통계 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-gray-600 text-sm font-semibold mb-1">
                총 플레이 기록
              </p>
              <p className="text-3xl font-bold text-blue-600">{totalScores}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-semibold mb-1">
                평균 점수
              </p>
              <p className="text-3xl font-bold text-green-600">
                {scores.length > 0
                  ? (
                      scores.reduce((acc, s) => acc + s.score, 0) / scores.length
                    ).toFixed(1)
                  : '-'}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-semibold mb-1">
                총 플레이 인원
              </p>
              <p className="text-3xl font-bold text-purple-600">
                {scores.length > 0
                  ? new Set(scores.map((s) => s.playerName)).size
                  : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* 리더보드 테이블 */}
        {scores.length > 0 ? (
          <>
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                      <th className="px-6 py-4 text-left font-bold w-16">
                        등위
                      </th>
                      <th className="px-6 py-4 text-left font-bold">닉네임</th>
                      <th className="px-6 py-4 text-center font-bold">점수</th>
                      <th className="px-6 py-4 text-center font-bold">정확도</th>
                      <th className="px-6 py-4 text-left font-bold">기록 일시</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scores.map((score, index) => {
                      const rank =
                        (currentPage - 1) * itemsPerPage + index + 1;
                      const accuracy = getAccuracyPercentage(
                        score.score,
                        score.totalQuestions
                      );
                      return (
                        <tr
                          key={score.id}
                          className={`border-b transition-colors ${
                            index % 2 === 0
                              ? 'bg-gray-50 hover:bg-gray-100'
                              : 'bg-white hover:bg-gray-100'
                          }`}
                        >
                          <td className="px-6 py-4 font-bold text-lg">
                            <span className="mr-2">{getMedalEmoji(rank)}</span>
                            {rank}
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-800">
                            {score.playerName}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="font-bold text-blue-600">
                              {score.score} / {score.totalQuestions}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center">
                              <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className={`h-2 rounded-full transition-all ${
                                    accuracy >= 80
                                      ? 'bg-green-500'
                                      : accuracy >= 60
                                      ? 'bg-yellow-500'
                                      : accuracy >= 40
                                      ? 'bg-orange-500'
                                      : 'bg-red-500'
                                  }`}
                                  style={{
                                    width: `${accuracy}%`,
                                  }}
                                ></div>
                              </div>
                              <span className="font-semibold text-gray-700 w-12">
                                {accuracy}%
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(score.createdAt).toLocaleDateString(
                              'ko-KR',
                              {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 페이지네이션 */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="bg-white hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors"
                >
                  이전
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`font-bold py-2 px-3 rounded-lg transition-colors ${
                          currentPage === page
                            ? 'bg-purple-600 text-white'
                            : 'bg-white hover:bg-gray-200 text-gray-800'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="bg-white hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors"
                >
                  다음
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg shadow-2xl p-12 text-center">
            <p className="text-2xl font-semibold text-gray-800 mb-4">
              아직 기록된 점수가 없습니다.
            </p>
            <p className="text-gray-600 mb-8">
              퀴즈를 완료하고 리더보드에 올라보세요!
            </p>
            <Link href="/quiz">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg transition-colors text-lg">
                퀴즈 시작하기
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
