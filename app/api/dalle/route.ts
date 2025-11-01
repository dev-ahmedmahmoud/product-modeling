import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt } = body;

    // Validate the prompt
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'Please provide a valid prompt for image generation.' },
        { status: 400 }
      );
    }

    // Check if prompt is too long
    if (prompt.length > 1000) {
      return NextResponse.json(
        { error: 'Prompt is too long. Please keep it under 1000 characters.' },
        { status: 400 }
      );
    }

    // Generate image using DALL-E 3
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt.trim(),
      n: 1,
      size: "1024x1024",
      quality: "standard",
      response_format: "b64_json"
    });

    const imageData = response.data?.[0];

    if (!imageData || !imageData.b64_json) {
      return NextResponse.json(
        { error: 'Failed to generate image. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      photo: imageData.b64_json,
      revised_prompt: imageData.revised_prompt || prompt
    });

  } catch (error: any) {
    console.error('DALL-E API Error:', error);

    // Handle specific OpenAI API errors
    if (error?.error?.code === 'insufficient_quota' || error.message?.includes('Billing hard limit has been reached')) {
      return NextResponse.json(
        { 
          error: 'OpenAI billing limit reached. Please add credits to your OpenAI account or try the file upload feature instead.',
          errorType: 'billing_limit'
        },
        { status: 429 }
      );
    }

    if (error?.error?.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: 'Invalid API configuration. Please contact support.' },
        { status: 401 }
      );
    }

    if (error?.error?.code === 'content_policy_violation') {
      return NextResponse.json(
        { error: 'Your prompt violates OpenAI content policy. Please try a different prompt.' },
        { status: 400 }
      );
    }

    if (error?.error?.code === 'rate_limit_exceeded') {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment before trying again.' },
        { status: 429 }
      );
    }

    // Handle network/timeout errors
    if (error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      return NextResponse.json(
        { error: 'Network error. Please check your internet connection and try again.' },
        { status: 503 }
      );
    }

    // Generic error fallback
    return NextResponse.json(
      { error: 'Something went wrong while generating the image. Please try again.' },
      { status: 500 }
    );
  }
}