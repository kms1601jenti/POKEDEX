'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Image from 'next/image';

const MAX_POKEMON = 1025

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
  // LocalStorage 키
  const STORAGE_KEY = 'pokemon_quiz_state';

  // 퀴즈 상태 저장
  const saveQuizState = (custom?: Partial<{
    currentQuestion: number;
    score: number;
    lives: number;
    questionCount: number;
    quizFinished: boolean;
  }>) => {
    const state = {
      currentQuestion,
      score,
      lives,
      questionCount,
      quizFinished,
      ...custom,
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  };

  // 퀴즈 상태 복원
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const state = JSON.parse(saved);
          if (state && !state.quizFinished) {
            setCurrentQuestion(state.currentQuestion ?? 0);
            setScore(state.score ?? 0);
            setLives(state.lives ?? MAX_LIVES);
            setQuestionCount(state.questionCount ?? 0);
            setQuizFinished(false);
            setRestored(true);
          }
        } catch {}
      }
      setRestored(true);
    }
  }, []);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [scoreSaved, setScoreSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);

  const MAX_LIVES = 3;
  const QUESTIONS_TO_GENERATE = 100; // 미리 100개의 문제를 생성

  // 문제 생성 함수: 이름/타입/특성
  const generateNameQuestion = async (id: number): Promise<QuizQuestion> => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const pokemon = await response.json();
    const speciesResponse = await fetch(pokemon.species.url);
    const speciesData = await speciesResponse.json();
    const correctName = speciesData.names.find((n: any) => n.language.name === 'ko')?.name 
      || pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    // 오답 포켓몬 3개
    const otherIds = new Set<number>();
    while (otherIds.size < 3) {
      const otherId = Math.floor(Math.random() * MAX_POKEMON) + 1;
      if (otherId !== id) otherIds.add(otherId);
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
    const allOptions = [correctName, ...otherPokemon].sort(() => Math.random() - 0.5);
    const correctAnswerIndex = allOptions.indexOf(correctName);
    return {
      id,
      question: '이 포켓몬의 이름은?',
      image: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default,
      options: allOptions,
      correctAnswer: correctAnswerIndex,
      pokemonId: id,
      explanation: `${correctName}입니다!`,
    };
  };

  const generateTypeQuestion = async (id: number): Promise<QuizQuestion> => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const pokemon = await response.json();
    const speciesResponse = await fetch(pokemon.species.url);
    const speciesData = await speciesResponse.json();
    const korName = speciesData.names.find((n: any) => n.language.name === 'ko')?.name 
      || pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    // 타입 정보
    const typeNames = await Promise.all(
      pokemon.types.map(async (t: any) => {
        const typeRes = await fetch(t.type.url);
        const typeData = await typeRes.json();
        return typeData.names.find((n: any) => n.language.name === 'ko')?.name || t.type.name;
      })
    );
    const correctType = typeNames.join(', ');
    // 오답 타입 3개
    const allTypeList = ['풀', '불꽃', '물', '전기', '에스퍼', '얼음', '격투', '독', '땅', '비행', '벌레', '바위', '고스트', '드래곤', '강철', '페어리', '노말', '악'];
    const wrongTypes = allTypeList.filter(t => !correctType.includes(t));
    const otherTypes = wrongTypes.sort(() => Math.random() - 0.5).slice(0, 3);
    const allOptions = [correctType, ...otherTypes].sort(() => Math.random() - 0.5);
    const correctAnswerIndex = allOptions.indexOf(correctType);
    return {
      id,
      question: `${korName}의 타입은 무엇일까요?`,
      image: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default,
      options: allOptions,
      correctAnswer: correctAnswerIndex,
      pokemonId: id,
      explanation: `정답: ${correctType}`,
    };
  };

  const generateAbilityQuestion = async (id: number): Promise<QuizQuestion> => {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const pokemon = await response.json();
    const speciesResponse = await fetch(pokemon.species.url);
    const speciesData = await speciesResponse.json();
    const korName = speciesData.names.find((n: any) => n.language.name === 'ko')?.name 
      || pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    // 특성 정보
    const abilityNames = await Promise.all(
      pokemon.abilities.map(async (a: any) => {
        const abilityRes = await fetch(a.ability.url);
        const abilityData = await abilityRes.json();
        return abilityData.names.find((n: any) => n.language.name === 'ko')?.name || a.ability.name;
      })
    );
    const correctAbility = abilityNames[0];
    // 오답 특성 3개
    const allAbilityList = ['정상', '맹독', '불꽃몸', '쓱쓱', '위협', '정신력', '프레셔', '축전', '모래숨기', '이상한비늘', '변색', '배짱', '도주', '촉촉바디', '초식', '무기력', '복안', '분노의점액', '슬러시', '마이페이스', '천진', '위엄', '저주받은바디', '메아리', '메탈프로텍트', '스킬링크', '이판사판'];
    const wrongAbilities = allAbilityList.filter(a => !correctAbility.includes(a));
    const otherAbilities = wrongAbilities.sort(() => Math.random() - 0.5).slice(0, 3);
    const allOptions = [correctAbility, ...otherAbilities].sort(() => Math.random() - 0.5);
    const correctAnswerIndex = allOptions.indexOf(correctAbility);
    return {
      id,
      question: `${korName}의 특성 중 하나는 무엇일까요?`,
      image: pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default,
      options: allOptions,
      correctAnswer: correctAnswerIndex,
      pokemonId: id,
      explanation: `정답: ${correctAbility}`,
    };
  };

  // 문제 출제 로직
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);

  useEffect(() => {
    if (!restored) return; // 상태 복원 전에는 문제 출제하지 않음
    const nextQuiz = async () => {
      setLoading(true);
      let id = Math.floor(Math.random() * MAX_POKEMON) + 1;
      let quiz: QuizQuestion;
      if (score < 10) {
        quiz = await generateNameQuestion(id);
      } else if (score < 20) {
        quiz = await generateTypeQuestion(id);
      } else {
        quiz = await generateAbilityQuestion(id);
      }
      setCurrentQuiz(quiz);
      setLoading(false);
    };
    if (!quizFinished && !showResult) nextQuiz();
    // 상태 저장
    if (!quizFinished && !showResult) {
      saveQuizState();
    }
  }, [currentQuestion, score, quizFinished, showResult, restored]);

  const handleAnswerClick = (optionIndex: number) => {
    setSelectedAnswer(optionIndex);
    setShowResult(true);
    if (!currentQuiz) return;
    // 정답 확인
    if (optionIndex === currentQuiz.correctAnswer) {
      setScore(score + 1);
      saveQuizState({ score: score + 1 });
    } else {
      // 틀린 경우 목숨 감소
      const newLives = lives - 1;
      setLives(newLives);
      saveQuizState({ lives: newLives });
      if (newLives === 0) {
        setTimeout(() => {
          setQuizFinished(true);
          saveQuizState({ quizFinished: true });
        }, 1500);
      }
    }
  };

  const handleNextQuestion = () => {
    if (lives > 0) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setQuestionCount(questionCount + 1);
      saveQuizState({
        currentQuestion: currentQuestion + 1,
        questionCount: questionCount + 1,
      });
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setLives(MAX_LIVES);
    setShowResult(false);
    setSelectedAnswer(null);
    setQuizFinished(false);
    setPlayerName('');
    setScoreSaved(false);
    setQuestionCount(0);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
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
          score: score,
          totalQuestions: score,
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

  if (loading || !currentQuiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-400 to-red-400 flex items-center justify-center">
        <div className="text-white text-3xl font-bold drop-shadow-lg">
          퀴즈를 생성 중입니다...
        </div>
      </div>
    );
  }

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
        </div>

        {!quizFinished ? (
          <div className="bg-white rounded-lg shadow-2xl p-8">
            {/* 진행 정보 */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 font-semibold">
                    문제: {questionCount + 1}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-blue-600">
                    점수: {score}
                  </span>
                  <span className="text-2xl">
                    {Array(lives).fill('❤️').join('')}
                    {Array(MAX_LIVES - lives).fill('🖤').join('')}
                  </span>
                </div>
              </div>
            </div>

            {/* 질문 */}
            <div className="text-center mb-8">
              <div className="relative w-full h-64 mb-6 flex items-center justify-center bg-gray-100 rounded-lg">
                {currentQuiz.image ? (
                  <Image
                    src={currentQuiz.image}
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
                {currentQuiz.question}
              </h2>
            </div>

            {/* 선택지 */}
            <div className="space-y-4 mb-8">
              {currentQuiz.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === currentQuiz.correctAnswer;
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
                    onClick={() => {
                      if (!showResult) handleAnswerClick(index);
                    }}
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
                  selectedAnswer === currentQuiz.correctAnswer
                    ? 'bg-green-100 border-2 border-green-500'
                    : 'bg-red-100 border-2 border-red-500'
                }`}>
                  <p className={`font-semibold ${
                    selectedAnswer === currentQuiz.correctAnswer
                      ? 'text-green-800'
                      : 'text-red-800'
                  }`}>
                    {selectedAnswer === currentQuiz.correctAnswer ? '✓ 정답입니다!' : '✗ 틀렸습니다.'}
                  </p>
                  <p className="text-gray-700 mt-2">{currentQuiz.explanation}</p>
                </div>

                {lives === 0 ? (
                  <div className="bg-yellow-100 border-2 border-yellow-500 p-4 rounded-lg">
                    <p className="font-semibold text-yellow-800">
                      😢 모든 목숨을 잃었습니다! 게임이 끝났습니다.
                    </p>
                  </div>
                ) : null}

                <button
                  onClick={handleNextQuestion}
                  disabled={lives === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition-colors"
                >
                  다음 문제
                </button>
              </div>
            )}
          </div>
        ) : (
          // 결과 화면
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              게임 종료!
            </h2>

            <div className="mb-8">
              <div className="text-8xl font-bold text-blue-600 mb-4">
                {score}
              </div>
              <p className="text-2xl font-semibold text-gray-700 mb-2">
                {questionCount}개 문제 중 {score}개 정답
              </p>
              <div className="text-lg text-gray-600">
                {questionCount > 0 && (
                  <>
                    정확도: {Math.round((score / questionCount) * 100)}%<br/>
                    {score >= questionCount * 0.8
                      ? '🎉 훌륭합니다! 포켓몬 박사가 되고 있어요!'
                      : score >= questionCount * 0.6
                      ? '👍 좋습니다! 포켓몬 지식을 더 쌓아보세요.'
                      : score >= questionCount * 0.4
                      ? '📚 괜찮습니다! 더 열심히 공부해봐요.'
                      : '💪 화이팅! 다시 한 번 도전해보세요!'}
                  </>
                )}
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
