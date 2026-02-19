// AI-powered 세특 (과목세부능력특기사항) Generator
// Uses Google's Gemini API to generate personalized achievement records

/**
 * Generate 세특 for a student based on their responses
 * @param {Object} studentData - Student's form responses
 * @returns {Promise<string>} - Generated 세특 content
 */
async function generateSetech(studentData) {
    // Check if API key is configured
    if (!CONFIG.GEMINI_API_KEY || CONFIG.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        throw new Error('Gemini API 키가 설정되지 않았습니다. config.js 파일을 확인해주세요.');
    }

    // Prepare the prompt
    const prompt = createSetechPrompt(studentData);

    // Call Gemini API - using stable gemini-2.5-flash model
    const apiUrl = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,  // Increased to handle long prompts
                },
                safetySettings: [
                    {
                        category: "HARM_CATEGORY_HARASSMENT",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_HATE_SPEECH",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        threshold: "BLOCK_NONE"
                    },
                    {
                        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                        threshold: "BLOCK_NONE"
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API 오류: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();

        // Debug: Log the full response to see structure
        console.log('Gemini API 전체 응답:', JSON.stringify(data, null, 2));

        // Check if candidates exist
        if (!data.candidates || data.candidates.length === 0) {
            console.error('응답에 candidates가 없습니다:', data);
            throw new Error('세특 생성에 실패했습니다. API 응답에 결과가 없습니다.');
        }

        const candidate = data.candidates[0];

        // Check if content was blocked
        if (candidate.finishReason === 'SAFETY') {
            console.error('안전 필터에 의해 차단됨:', candidate.safetyRatings);
            throw new Error('세특 생성이 안전 필터에 의해 차단되었습니다. 프롬프트를 수정해주세요.');
        }

        // Extract generated text
        const generatedText = candidate.content?.parts?.[0]?.text;

        // Debug: Log what we extracted
        console.log('추출된 텍스트:', generatedText);

        if (!generatedText) {
            console.error('응답 구조:', data);
            console.error('Candidate:', candidate);
            throw new Error(`세특 생성에 실패했습니다. finishReason: ${candidate.finishReason || 'unknown'}`);
        }

        return generatedText.trim();

    } catch (error) {
        console.error('세특 생성 오류:', error);
        throw error;
    }
}

/**
 * Create a detailed prompt for Gemini API
 * @param {Object} data - Student's form responses
 * @returns {string} - Formatted prompt
 */
function createSetechPrompt(data) {
    let prompt = `학생의 정수론 수업 활동을 바탕으로 과목세부능력특기사항을 작성하세요.

## 학생 응답

**기억에 남는 수업과 배운 점:**
${data.question1}

**자기 평가:**
${data.question2}

**느낀점과 성장:**
${data.question4}`;

    // Add teacher feedback if available
    if (data.teacherFeedback) {
        prompt += `\n\n**교사 추가 관찰 내용 (매우 중요 - 필수 반영):**\n${data.teacherFeedback}`;
    }

    prompt += `\n\n## 작성 지침

**중요: 학생이 작성한 내용과 교사 관찰 내용을 바탕으로 작성하세요. 없는 내용을 지어내거나 과장하지 마세요.**

1. **내용 반영**:
   - 학생의 응답을 중심으로 하되, **교사 관찰 내용이 있다면 반드시 포함하여 서술**
   - 학생이 언급한 수학 개념, 활동, 경험 사용
   - 학생 응답이 부족하더라도 교사 관찰 내용이 있다면 이를 활용하여 구체화

2. **구체적 서술**:
   - 학생이 언급한 수학 개념(정리, 공식, 증명)을 구체적으로 명시
   - 학생이 설명한 학습 과정과 사고 발전을 서술
   - 학생이 언급한 어려움과 극복 과정 포함

3. **형식**:
   - "~함.", "~였음.", "~보임." 평서문 종결어미
   - 한 문단, 학생 이름 미포함
   - "정수론 수업에서", "정수론 수업 중" 표현 금지

학생의 응답과 교사의 관찰 내용을 종합하여 과목세부능력특기사항을 작성하세요.`;

    return prompt;
}

/**
 * Save generated 세특 to Google Sheets
 * @param {string} studentId - Student ID
 * @param {string} studentName - Student name
 * @param {string} setechContent - Generated 세특 content
 */
async function saveSetechToSheet(studentId, studentName, setechContent) {
    if (!CONFIG.GOOGLE_SCRIPT_URL || CONFIG.GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        throw new Error('Google Apps Script URL이 설정되지 않았습니다.');
    }

    console.log('세특 저장 시작:', studentId, studentName);

    // Call the saveSetech function in Google Apps Script
    const url = `${CONFIG.GOOGLE_SCRIPT_URL}?action=saveSetech`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            mode: 'no-cors',  // Bypass CORS preflight
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                studentId: studentId,
                studentName: studentName,
                setechContent: setechContent
            })
        });

        // With no-cors mode, we cannot read the response
        // We assume success if no error is thrown
        console.log('세특 저장 요청 전송 완료');

        // Wait a bit for Google Sheets to process
        await new Promise(resolve => setTimeout(resolve, 1500));

        return { status: 'success' };

    } catch (error) {
        console.error('세특 저장 오류:', error);
        throw new Error(`세특을 Google Sheets에 저장하는 중 오류가 발생했습니다: ${error.message}`);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateSetech,
        saveSetechToSheet
    };
}
