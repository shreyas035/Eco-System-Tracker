import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await axios.post(`${process.env.NEXT_PUBLIC_FASTAPI_URL ?? 'http://localhost:8000'}/recommend`, body);
    return NextResponse.json(response.data);
  } catch (error) {
    return NextResponse.json({ message: 'Recommendation service unavailable', error: axios.isAxiosError(error) ? error.message : 'Unknown error' }, { status: 500 });
  }
}

