import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { playerName, score, totalQuestions } = await request.json();

    if (!playerName || score === undefined || !totalQuestions) {
      return NextResponse.json(
        { error: '필수 필드가 없습니다' },
        { status: 400 }
      );
    }

    const stmt = db.prepare(
      'INSERT INTO scores (playerName, score, totalQuestions) VALUES (?, ?, ?)'
    );
    const result = stmt.run(playerName, score, totalQuestions);

    return NextResponse.json(
      { id: result.lastInsertRowid, message: '점수가 저장되었습니다' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error saving score:', error);
    return NextResponse.json(
      { error: '점수 저장 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const offset = searchParams.get('offset') || '0';

    const stmt = db.prepare(
      `SELECT id, playerName, score, totalQuestions, createdAt 
       FROM scores 
       ORDER BY score DESC, createdAt DESC
       LIMIT ? OFFSET ?`
    );
    const scores = stmt.all(parseInt(limit), parseInt(offset));

    const countStmt = db.prepare('SELECT COUNT(*) as total FROM scores');
    const { total } = countStmt.get() as { total: number };

    return NextResponse.json({
      scores,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    console.error('Error fetching scores:', error);
    return NextResponse.json(
      { error: '점수 조회 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
