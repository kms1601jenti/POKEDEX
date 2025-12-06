'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface QuizQuestion {
  id: number;
  question: string;
  image: string;
  options: string[];
  correctAnswer: number;
  pokemonId: number;
  explanation: string;
}

interface SaveScoreResponse {
  id: number;
  message: string;
}

export default function PokemonQuiz() {
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<boolean[]>([]);
  const [loading, setLoading] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [scoreSaved, setScoreSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // PokeAPI에서 퀴즈 데이터 생성 (한국어 포함)
  useEffect(() => {
    const generateQuiz = async () => {
      try {
        setLoading(true);
        
        // 임의의 포켓몬 10마리 선택
        const quizSize = 10;
        const randomIds: number[] = [];
        
        for (let i = 0; i < quizSize; i++) {
          let randomId = Math.floor(Math.random() * 1025) + 1;
          while (randomIds.includes(randomId)) {
            randomId = Math.floor(Math.random() * 1025) + 1;
          }
          randomIds.push(randomId);
        }
        
        // 각 포켓몬에 대해 퀴즈 생성
        const questions = await Promise.all(
          randomIds.map(async (id) => {
            // 정답 포켓몬
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            const pokemon = await response.json();
            
            // 한국어 이름 가져오기
            const speciesResponse = await fetch(pokemon.species.url);
            const speciesData = await speciesResponse.json();
            const correctName = speciesData.names.find((n: any) => n.language.name === 'ko')?.name 
              || pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
            
            // 오답 포켓몬 3개 선택
            const otherIds = new Set<number>();
            while (otherIds.size < 3) {
              const otherId = Math.floor(Math.random() * 151) + 1;
              if (otherId !== id) {
                otherIds.add(otherId);
              }
            }
            
            const otherPokemon = await Promise.all(
              Array.from(otherIds).map(async (otherId) => {
                const otherResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${otherId}`);
                const otherPokemonData = await otherResponse.json();
                
                const otherSpeciesResponse = await fetch(otherPokemonData.species.url);
                const otherSpeciesData = await otherSpeciesResponse.json();
                const otherName = otherSpeciesData.names.find((n: any) => n.language.name === 'ko')?.name 
                  || otherPokemonData.name.charAt(0).toUpperCase() + otherPokemonData.name.slice(1);
                
                return otherName;
              })
            );
            
            // 선택지 섞기
            const allOptions = [correctName, ...otherPokemon].sort(() => Math.random() - 0.5);
            const correctAnswerIndex = allOptions.indexOf(correctName);
            
            return {
              id: id,
              question: '이 포켓몬의 이름은?',
              image: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default,
              options: allOptions,
              correctAnswer: correctAnswerIndex,
              pokemonId: id,
              explanation: `${correctName}입니다!`
            };
          })
        );
        
        setQuizQuestions(questions);
      } catch (error) {
        console.error('퀴즈를 생성하는 중 오류가 발생했습니다:', error);
      } finally {
        setLoading(false);
      }
    };
    
    generateQuiz();
  }, []);

  const handleAnswerClick = (optionIndex: number) => {
    setSelectedAnswer(optionIndex);
    setShowResult(true);

    // 정답 확인
    if (optionIndex === quizQuestions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }

    // 답변 기록
    const newAnswered = [...answeredQuestions];
    newAnswered[currentQuestion] = true;
    setAnsweredQuestions(newAnswered);
  };

  const handleNextQuestion = () => {
    if (currentQuestion + 1 < quizQuestions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);
    setSelectedAnswer(null);
    setQuizFinished(false);
    setAnsweredQuestions([]);
    setPlayerName('');
    setScoreSaved(false);
  };

  const handleSaveScore = async () => {
    if (!playerName.trim()) {
      alert('닉네임을 입력해주세요!');
      return;
    }

    setSaveLoading(true);
    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playerName: playerName.trim(),
          score,
          totalQuestions: quizQuestions.length,
        }),
      });

      if (response.ok) {
        setScoreSaved(true);
      } else {
        alert('점수 저장에 실패했습니다.');
      }
    } catch (error) {
      console.error('Error saving score:', error);
      alert('점수 저장 중 오류가 발생했습니다.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 flex items-center justify-center">
        <div className="text-white text-3xl font-bold drop-shadow-lg">
          퀴즈를 생성 중입니다...
        </div>
      </div>
    );
  }

  if (quizQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-2xl p-8 text-center max-w-md">
          <p className="text-lg font-semibold text-gray-800 mb-4">
            퀴즈를 로드할 수 없습니다.
          </p>
          <Link href="/">
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg">
              홈으로 돌아가기
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const question = quizQuestions[currentQuestion];
  const percentage = Math.round((score / quizQuestions.length) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 p-6">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="text-white text-xl font-bold hover:opacity-80 transition-opacity"
          >
            ← 돌아가기
          </Link>
          <h1 className="text-4xl font-bold text-white drop-shadow-lg text-center flex-1">
            포켓몬 퀴즈
          </h1>
          <div className="w-20"></div>
        </div>

        {!quizFinished ? (
          <div className="bg-white rounded-lg shadow-2xl p-8">
            {/* 진행률 */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-semibold">
                  문제 {currentQuestion + 1} / {quizQuestions.length}
                </span>
                <span className="text-lg font-bold text-blue-600">
                  점수: {score}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%`
                  }}
                ></div>
              </div>
            </div>

            {/* 질문 */}
            <div className="text-center mb-8">
              <div className="relative w-full h-64 mb-6 flex items-center justify-center bg-gray-100 rounded-lg">
                {question.image ? (
                  <Image
                    src={question.image}
                    alt="포켓몬"
                    width={240}
                    height={240}
                    className="object-contain"
                    unoptimized
                  />
                ) : (
                  <div className="text-5xl">🔍</div>
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {question.question}
              </h2>
            </div>

            {/* 선택지 */}
            <div className="space-y-4 mb-8">
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === question.correctAnswer;
                const isWrong = isSelected && !isCorrect;

                let buttonClass = 'bg-gray-100 hover:bg-gray-200 text-gray-800';
                if (showResult) {
                  if (isCorrect) {
                    buttonClass = 'bg-green-500 text-white';
                  } else if (isWrong) {
                    buttonClass = 'bg-red-500 text-white';
                  } else {
                    buttonClass = 'bg-gray-100 text-gray-800';
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => !showResult && handleAnswerClick(index)}
                    disabled={showResult}
                    className={`w-full p-4 rounded-lg font-semibold transition-all text-lg ${buttonClass} ${
                      !showResult ? 'cursor-pointer hover:scale-105' : 'cursor-default'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {/* 설명 및 다음 버튼 */}
            {showResult && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${
                  selectedAnswer === question.correctAnswer
                    ? 'bg-green-100 border-2 border-green-500'
                    : 'bg-red-100 border-2 border-red-500'
                }`}>
                  <p className={`font-semibold ${
                    selectedAnswer === question.correctAnswer
                      ? 'text-green-800'
                      : 'text-red-800'
                  }`}>
                    {selectedAnswer === question.correctAnswer ? '✓ 정답입니다!' : '✗ 틀렸습니다.'}
                  </p>
                  <p className="text-gray-700 mt-2">{question.explanation}</p>
                </div>

                <button
                  onClick={handleNextQuestion}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors"
                >
                  {currentQuestion + 1 === quizQuestions.length
                    ? '결과 보기'
                    : '다음 문제'}
                </button>
              </div>
            )}
          </div>
        ) : (
          // 결과 화면
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              퀴즈 완료!
            </h2>

            <div className="mb-8">
              <div className="text-8xl font-bold text-blue-600 mb-4">
                {percentage}%
              </div>
              <p className="text-2xl font-semibold text-gray-700 mb-2">
                {score} / {quizQuestions.length} 정답
              </p>
              <div className="text-lg text-gray-600">
                {percentage >= 80
                  ? '🎉 훌륭합니다! 포켓몬 박사가 되고 있어요!'
                  : percentage >= 60
                  ? '👍 좋습니다! 포켓몬 지식을 더 쌓아보세요.'
                  : percentage >= 40
                  ? '📚 괜찮습니다! 더 열심히 공부해봐요.'
                  : '💪 화이팅! 다시 한 번 도전해보세요!'}
              </div>
            </div>

            {!scoreSaved ? (
              <div className="bg-gray-50 rounded-lg p-6 mb-8 border-2 border-gray-200">
                <p className="text-gray-700 font-semibold mb-4">
                  🏆 점수를 리더보드에 기록하시겠어요?
                </p>
                <div className="mb-4">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="닉네임을 입력해주세요"
                    maxLength={20}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    onKeyPress={(e) => e.key === 'Enter' && handleSaveScore()}
                  />
                </div>
                <button
                  onClick={handleSaveScore}
                  disabled={saveLoading}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition-colors"
                >
                  {saveLoading ? '저장 중...' : '점수 저장'}
                </button>
              </div>
            ) : (
              <div className="bg-green-50 rounded-lg p-6 mb-8 border-2 border-green-500">
                <p className="text-green-700 font-semibold">
                  ✓ 점수가 저장되었습니다!
                </p>
              </div>
            )}

            <div className="space-y-4">
              <Link href="/leaderboard">
                <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-lg transition-colors text-lg">
                  🏆 리더보드 보기
                </button>
              </Link>
              <button
                onClick={restartQuiz}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg transition-colors text-lg"
              >
                다시 풀기
              </button>
              <Link href="/">
                <button className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 rounded-lg transition-colors text-lg">
                  홈으로 돌아가기
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
