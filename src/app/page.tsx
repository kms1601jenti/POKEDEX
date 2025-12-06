'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Home() {
  const [isHovering, setIsHovering] = useState<'dex' | 'quiz' | 'leaderboard' | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 via-yellow-400 to-orange-500 flex items-center justify-center p-4">
      <main className="w-full max-w-2xl">
        {/* 헤더 */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-lg">
            포켓몬 도감
          </h1>
          <p className="text-xl text-white drop-shadow-md">
            포켓몬의 세계에 오신 것을 환영합니다!
          </p>
        </div>

        {/* 메인 버튼 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* 도감 버튼 */}
          <Link href="/dex">
            <div
              onMouseEnter={() => setIsHovering('dex')}
              onMouseLeave={() => setIsHovering(null)}
              className={`bg-white rounded-2xl p-8 cursor-pointer transition-all duration-300 transform ${
                isHovering === 'dex'
                  ? 'scale-105 shadow-2xl'
                  : 'shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="text-5xl mb-4 text-center">📚</div>
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-3">
                포켓몬 도감
              </h2>
              <p className="text-gray-600 text-center">
                모든 포켓몬의 정보를 확인하세요
              </p>
            </div>
          </Link>

          {/* 퀴즈 버튼 */}
          <Link href="/quiz">
            <div
              onMouseEnter={() => setIsHovering('quiz')}
              onMouseLeave={() => setIsHovering(null)}
              className={`bg-white rounded-2xl p-8 cursor-pointer transition-all duration-300 transform ${
                isHovering === 'quiz'
                  ? 'scale-105 shadow-2xl'
                  : 'shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="text-5xl mb-4 text-center">🎮</div>
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-3">
                포켓몬 퀴즈
              </h2>
              <p className="text-gray-600 text-center">
                포켓몬 지식을 시험해보세요
              </p>
            </div>
          </Link>
        </div>

        {/* 리더보드 버튼 */}
        <div className="mb-12">
          <Link href="/leaderboard">
            <div
              onMouseEnter={() => setIsHovering('leaderboard')}
              onMouseLeave={() => setIsHovering(null)}
              className={`bg-white rounded-2xl p-8 cursor-pointer transition-all duration-300 transform w-full ${
                isHovering === 'leaderboard'
                  ? 'scale-105 shadow-2xl'
                  : 'shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="text-5xl mb-4 text-center">🏆</div>
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-3">
                리더보드
              </h2>
              <p className="text-gray-600 text-center">
                최고의 퀴즈 점수 기록을 확인하세요
              </p>
            </div>
          </Link>
        </div>

        {/* 푸터 */}
        <div className="text-center text-white drop-shadow-md">
          <p className="text-sm">
            © 2025 포켓몬 도감 & 퀴즈 | Powered by Next.js
          </p>
        </div>
      </main>
    </div>
  );
}
