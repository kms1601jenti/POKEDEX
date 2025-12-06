'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface Pokemon {
  id: number;
  name: string;
  image: string;
  type: string[];
  generation?: string;
  height?: number;
  weight?: number;
}

// 세대 이름을 한글로 변환하는 함수
const convertGenerationToKorean = (generationName: string): string => {
  const generationMap: Record<string, string> = {
    'generation-i': '1세대',
    'generation-ii': '2세대',
    'generation-iii': '3세대',
    'generation-iv': '4세대',
    'generation-v': '5세대',
    'generation-vi': '6세대',
    'generation-vii': '7세대',
    'generation-viii': '8세대',
    'generation-ix': '9세대',
  };
  return generationMap[generationName] || generationName;
};

export default function PokemonDex() {
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [filteredList, setFilteredList] = useState<Pokemon[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedGeneration, setSelectedGeneration] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [allTypes, setAllTypes] = useState<string[]>([]);
  const [allGenerations, setAllGenerations] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // PokeAPI에서 포켓몬 데이터 가져오기 (한국어 포함)
  useEffect(() => {
    const fetchPokemon = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1026');
        const data = await response.json();
        
        // 각 포켓몬의 상세 정보 가져오기
        const pokemonDetails = await Promise.all(
          data.results.map(async (pokemon: any) => {
            const detailResponse = await fetch(pokemon.url);
            const detail = await detailResponse.json();
            
            // 한국어 이름 가져오기
            const speciesResponse = await fetch(detail.species.url);
            const speciesData = await speciesResponse.json();
            const koreanName = speciesData.names.find((n: any) => n.language.name === 'ko')?.name 
              || detail.name.charAt(0).toUpperCase() + detail.name.slice(1);
            
            // 한국어 타입 가져오기
            const koreanTypes = await Promise.all(
              detail.types.map(async (t: any) => {
                const typeResponse = await fetch(t.type.url);
                const typeData = await typeResponse.json();
                return typeData.names.find((n: any) => n.language.name === 'ko')?.name || t.type.name;
              })
            );
            
            // 세대 정보 가져오기
            const generationNameEng = speciesData.generation?.name || 'unknown';
            const generationNameKor = convertGenerationToKorean(generationNameEng);
            
            return {
              id: detail.id,
              name: koreanName,
              image: detail.sprites.other['official-artwork'].front_default || detail.sprites.front_default,
              type: koreanTypes,
              generation: generationNameKor,
              height: detail.height,
              weight: detail.weight,
            };
          })
        );
        
        setPokemonList(pokemonDetails);
        setFilteredList(pokemonDetails);
        
        // 모든 세대 수집
        const generationSet = new Set<string>();
        pokemonDetails.forEach((pokemon: Pokemon) => {
          if (pokemon.generation) {
            generationSet.add(pokemon.generation);
          }
        });
        setAllGenerations(Array.from(generationSet).sort());
        
        // 모든 타입 수집
        const typesSet = new Set<string>();
        pokemonDetails.forEach((pokemon: Pokemon) => {
          pokemon.type.forEach((type: string) => typesSet.add(type));
        });
        setAllTypes(Array.from(typesSet).sort());
      } catch (error) {
        console.error('포켓몬 데이터를 가져오는 중 오류가 발생했습니다:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPokemon();
  }, []);

  useEffect(() => {
    let filtered = pokemonList;

    // 검색어로 필터링
    if (searchTerm) {
      filtered = filtered.filter(pokemon =>
        pokemon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pokemon.id.toString().includes(searchTerm)
      );
    }

    // 타입으로 필터링
    if (selectedType) {
      filtered = filtered.filter(pokemon =>
        pokemon.type.includes(selectedType)
      );
    }

    // 세대로 필터링
    if (selectedGeneration) {
      filtered = filtered.filter(pokemon =>
        pokemon.generation === selectedGeneration
      );
    }

    setFilteredList(filtered);
    setCurrentPage(1); // 필터링 변경 시 첫 페이지로 이동
  }, [searchTerm, selectedType, selectedGeneration, pokemonList]);

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPokemonList = filteredList.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-cyan-300 to-blue-500 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="text-white text-xl font-bold hover:opacity-80 transition-opacity"
          >
            ← 돌아가기
          </Link>
          <h1 className="text-4xl font-bold text-white drop-shadow-lg text-center flex-1">
            포켓몬 도감
          </h1>
          <div className="w-20"></div>
        </div>

        {/* 필터 섹션 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          {/* 검색바 */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              포켓몬 검색 (이름 또는 번호)
            </label>
            <input
              type="text"
              placeholder="예: 피카츄, 25..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-black w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* 타입 필터 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              타입으로 필터링
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
              <button
                onClick={() => setSelectedType('')}
                className={`px-3 py-2 rounded-full font-semibold transition-all ${
                  selectedType === ''
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                전체
              </button>
              {allTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-2 rounded-full font-semibold transition-all capitalize ${
                    selectedType === type
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 세대 필터 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              세대로 필터링
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
              <button
                onClick={() => setSelectedGeneration('')}
                className={`px-3 py-2 rounded-full font-semibold transition-all ${
                  selectedGeneration === ''
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                전체
              </button>
              {allGenerations.map((generation) => (
                <button
                  key={generation}
                  onClick={() => setSelectedGeneration(generation)}
                  className={`px-3 py-2 rounded-full font-semibold transition-all capitalize ${
                    selectedGeneration === generation
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {generation}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 포켓몬 목록 */}
        {loading ? (
          <div className="text-center text-white text-2xl font-bold">
            로딩 중...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {currentPokemonList.map((pokemon) => (
              <div
                key={pokemon.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-shadow hover:scale-105 transform"
              >
                <div className="relative w-full h-40 mb-4 flex items-center justify-center bg-gray-100 rounded-lg">
                  {pokemon.image ? (
                    <Image
                      src={pokemon.image}
                      alt={pokemon.name}
                      width={160}
                      height={160}
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="text-4xl">🔍</div>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500 font-semibold">
                    #{String(pokemon.id).padStart(3, '0')}
                  </p>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    {pokemon.name}
                  </h3>
                  {pokemon.height && pokemon.weight && (
                    <div className="text-xs text-gray-600 mb-3">
                      <p>키: {(pokemon.height / 10).toFixed(1)}m</p>
                      <p>무게: {(pokemon.weight / 10).toFixed(1)}kg</p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {pokemon.type.map((type) => (
                      <span
                        key={type}
                        className="inline-block px-3 py-1 bg-blue-500 text-white text-xs rounded-full font-semibold capitalize"
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredList.length === 0 && !loading && (
          <div className="text-center text-white text-xl">
            <p>검색 결과가 없습니다. 다시 시도해주세요.</p>
          </div>
        )}

        {filteredList.length > 0 && !loading && (
          <div className="flex flex-col items-center gap-6 mt-8">
            {/* 페이지네이션 버튼 */}
            <div className="flex justify-center items-center gap-3">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white text-blue-600 font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
              >
                이전
              </button>

              <div className="flex gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-2 rounded-lg font-semibold transition-all ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-blue-600 hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white text-blue-600 font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
              >
                다음
              </button>
            </div>

            {/* 페이지 정보 */}
            <div className="text-center text-white drop-shadow-md">
              <p className="text-lg font-semibold mb-2">
                총 {filteredList.length}개의 포켓몬 | 페이지 {currentPage} / {totalPages}
              </p>
              <p className="text-sm">
                {startIndex + 1} - {Math.min(endIndex, filteredList.length)} 표시 중
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
