// Google Apps Script for receiving and storing form submissions
// Deploy this as a Web App in your Google Sheet

// Instructions:
// 1. Open your Google Sheet
// 2. Go to Extensions > Apps Script
// 3. Delete any existing code and paste this entire file
// 4. Click "Deploy" > "New deployment"
// 5. Select type: "Web app"
// 6. Execute as: "Me"
// 7. Who has access: "Anyone"
// 8. Click "Deploy"
// 9. Copy the Web App URL and paste it in config.js as GOOGLE_SCRIPT_URL

/**
 * Handle POST requests from the student form
 */
function doPost(e) {
  try {
    // Check if this is a saveSetech request
    const params = e.parameter || {};
    if (params.action === 'saveSetech') {
      // Parse the incoming data
      const data = JSON.parse(e.postData.contents);
      const result = saveSetech(data.studentId, data.studentName, data.setechContent);
      
      // Return JSON response with CORS headers
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    } else if (params.action === 'deleteStudent') {
      // Parse the incoming data
      const data = JSON.parse(e.postData.contents);
      const result = deleteStudent(data.studentId);
      
      // Return JSON response with CORS headers
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Otherwise, handle as student form submission
    // Parse the incoming data
    const data = JSON.parse(e.postData.contents);
    
    // Get the active spreadsheet
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Get or create the "학생 응답" sheet
    let responseSheet = ss.getSheetByName('학생 응답');
    if (!responseSheet) {
      responseSheet = ss.insertSheet('학생 응답');
      
      // Add headers
      const headers = [
        '제출 시간',
        '학번',
        '이름',
        '질문1: 기억에 남는 수업',
        '질문2: 자기 평가',
        '질문3: 친구의 도움',
        '질문4: 느낀점과 성장',
        '설문1: 프로그램 도움 정도',
        '설문1: 척도 레이블',
        '설문2: 프로그램 소감',
        '세특 생성 여부'
      ];
      
      responseSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      
      // Format header row
      responseSheet.getRange(1, 1, 1, headers.length)
        .setBackground('#667eea')
        .setFontColor('#ffffff')
        .setFontWeight('bold')
        .setHorizontalAlignment('center');
      
      // Freeze header row
      responseSheet.setFrozenRows(1);
      
      // Set column widths
      responseSheet.setColumnWidth(1, 150); // 제출 시간
      responseSheet.setColumnWidth(2, 80);  // 학번
      responseSheet.setColumnWidth(3, 100); // 이름
      responseSheet.setColumnWidth(4, 400); // 질문1
      responseSheet.setColumnWidth(5, 400); // 질문2
      responseSheet.setColumnWidth(6, 400); // 질문3
      responseSheet.setColumnWidth(7, 400); // 질문4
      responseSheet.setColumnWidth(8, 80);  // 설문1
      responseSheet.setColumnWidth(9, 150); // 설문1 레이블
      responseSheet.setColumnWidth(10, 400); // 설문2
      responseSheet.setColumnWidth(11, 100); // 세특 생성 여부
    }
    
    // Prepare row data
    const rowData = [
      new Date(data.timestamp),
      data.studentId,
      data.studentName,
      data.question1,
      data.question2,
      data.question3,
      data.question4,
      data.survey1,
      data.survey1Label,
      data.survey2,
      '미생성'
    ];
    
    // Append the data
    responseSheet.appendRow(rowData);
    
    // Format the new row
    let lastRow = responseSheet.getLastRow();
    
    // Set text wrapping for long text columns
    responseSheet.getRange(lastRow, 4, 1, 4).setWrap(true);
    responseSheet.getRange(lastRow, 10, 1, 1).setWrap(true);
    
    // Set vertical alignment
    responseSheet.getRange(lastRow, 1, 1, 11).setVerticalAlignment('top');
    
    // Alternate row colors
    if (lastRow % 2 === 0) {
      responseSheet.getRange(lastRow, 1, 1, 11).setBackground('#f8f9fa');
    }
    
    // Get or create the "모둠 친구 도움 사례" sheet
    let groupHelpSheet = ss.getSheetByName('모둠 친구 도움 사례');
    if (!groupHelpSheet) {
      groupHelpSheet = ss.insertSheet('모둠 친구 도움 사례');
      
      // Add headers
      const groupHelpHeaders = [
        '제출 시간',
        '학번',
        '이름',
        '친구 도움 사례'
      ];
      
      groupHelpSheet.getRange(1, 1, 1, groupHelpHeaders.length).setValues([groupHelpHeaders]);
      
      // Format header row
      groupHelpSheet.getRange(1, 1, 1, groupHelpHeaders.length)
        .setBackground('#f093fb')
        .setFontColor('#ffffff')
        .setFontWeight('bold')
        .setHorizontalAlignment('center');
      
      // Freeze header row
      groupHelpSheet.setFrozenRows(1);
      
      // Set column widths
      groupHelpSheet.setColumnWidth(1, 150); // 제출 시간
      groupHelpSheet.setColumnWidth(2, 80);  // 학번
      groupHelpSheet.setColumnWidth(3, 100); // 이름
      groupHelpSheet.setColumnWidth(4, 600); // 친구 도움 사례
    }
    
    // Add group help data
    const groupHelpRow = [
      new Date(data.timestamp),
      data.studentId,
      data.studentName,
      data.question3
    ];
    groupHelpSheet.appendRow(groupHelpRow);
    
    // Format the new row
    lastRow = groupHelpSheet.getLastRow();
    groupHelpSheet.getRange(lastRow, 4, 1, 1).setWrap(true);
    groupHelpSheet.getRange(lastRow, 1, 1, 4).setVerticalAlignment('top');
    if (lastRow % 2 === 0) {
      groupHelpSheet.getRange(lastRow, 1, 1, 4).setBackground('#f8f9fa');
    }
    
    // Get or create the "증명 순서 맞추기 설문" sheet
    let surveySheet = ss.getSheetByName('증명 순서 맞추기 설문');
    if (!surveySheet) {
      surveySheet = ss.insertSheet('증명 순서 맞추기 설문');
      
      // Add headers
      const surveyHeaders = [
        '제출 시간',
        '학번',
        '이름',
        '도움 정도 (1-5)',
        '도움 정도 레이블',
        '프로그램 소감'
      ];
      
      surveySheet.getRange(1, 1, 1, surveyHeaders.length).setValues([surveyHeaders]);
      
      // Format header row
      surveySheet.getRange(1, 1, 1, surveyHeaders.length)
        .setBackground('#4facfe')
        .setFontColor('#ffffff')
        .setFontWeight('bold')
        .setHorizontalAlignment('center');
      
      // Freeze header row
      surveySheet.setFrozenRows(1);
      
      // Set column widths
      surveySheet.setColumnWidth(1, 150); // 제출 시간
      surveySheet.setColumnWidth(2, 80);  // 학번
      surveySheet.setColumnWidth(3, 100); // 이름
      surveySheet.setColumnWidth(4, 120); // 도움 정도
      surveySheet.setColumnWidth(5, 150); // 레이블
      surveySheet.setColumnWidth(6, 500); // 소감
    }
    
    // Add survey data
    const surveyRow = [
      new Date(data.timestamp),
      data.studentId,
      data.studentName,
      data.survey1,
      data.survey1Label,
      data.survey2
    ];
    surveySheet.appendRow(surveyRow);
    
    // Format the new row
    lastRow = surveySheet.getLastRow();
    surveySheet.getRange(lastRow, 6, 1, 1).setWrap(true);
    surveySheet.getRange(lastRow, 1, 1, 6).setVerticalAlignment('top');
    if (lastRow % 2 === 0) {
      surveySheet.getRange(lastRow, 1, 1, 6).setBackground('#f8f9fa');
    }
    
    // Get or create the "세특 생성" sheet
    let setechSheet = ss.getSheetByName('세특 생성');
    if (!setechSheet) {
      setechSheet = ss.insertSheet('세특 생성');
      
      // Add headers
      const setechHeaders = [
        '학번',
        '이름',
        '생성 시간',
        '과목세부능력특기사항'
      ];
      
      setechSheet.getRange(1, 1, 1, setechHeaders.length).setValues([setechHeaders]);
      
      // Format header row
      setechSheet.getRange(1, 1, 1, setechHeaders.length)
        .setBackground('#764ba2')
        .setFontColor('#ffffff')
        .setFontWeight('bold')
        .setHorizontalAlignment('center');
      
      // Freeze header row
      setechSheet.setFrozenRows(1);
      
      // Set column widths
      setechSheet.setColumnWidth(1, 80);   // 학번
      setechSheet.setColumnWidth(2, 100);  // 이름
      setechSheet.setColumnWidth(3, 150);  // 생성 시간
      setechSheet.setColumnWidth(4, 800);  // 세특
      
      // Set text wrapping for 세특 column
      setechSheet.getRange(2, 4, setechSheet.getMaxRows() - 1, 1).setWrap(true);
    }
    
    // Return success response
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: '제출이 완료되었습니다.',
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // Return error response
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle GET requests - return all student responses
 * This will be used by the admin dashboard
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const responseSheet = ss.getSheetByName('학생 응답');
    
    if (!responseSheet) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        data: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Get all data
    const data = responseSheet.getDataRange().getValues();
    
    // Skip header row
    const headers = data[0];
    const rows = data.slice(1);
    
    // Convert to array of objects
    const responses = rows.filter(row => {
      // Filter out empty rows or rows without essential data
      // Index 1 is Student ID, Index 2 is Name
      return row[1] && String(row[1]).trim() !== '' && row[2] && String(row[2]).trim() !== '';
    }).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      data: responses
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Save generated 세특 to the sheet
 * Called from admin dashboard after AI generation
 * UPDATED: Overwrites existing entry if found
 */
function saveSetech(studentId, studentName, setechContent) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Update the "학생 응답" sheet status
    const responseSheet = ss.getSheetByName('학생 응답');
    if (responseSheet) {
      const data = responseSheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        // Check Student ID (Column 2, index 1)
        if (String(data[i][1]) === String(studentId)) {
          responseSheet.getRange(i + 1, 11).setValue('생성완료');
          break;
        }
      }
    }
    
    // Add or Update "세특 생성" sheet
    const setechSheet = ss.getSheetByName('세특 생성');
    if (setechSheet) {
      const data = setechSheet.getDataRange().getValues();
      let rowIndex = -1;
      
      // Find existing row to overwrite
      for (let i = 1; i < data.length; i++) {
        // Check Student ID (Column 1, index 0)
        if (String(data[i][0]) === String(studentId)) {
          rowIndex = i + 1; // 1-based index
          break;
        }
      }
      
      if (rowIndex > 0) {
        // Overwrite existing row
        setechSheet.getRange(rowIndex, 3).setValue(new Date()); // Update timestamp
        setechSheet.getRange(rowIndex, 4).setValue(setechContent); // Update content
      } else {
        // Append new row
        const rowData = [
          studentId,
          studentName,
          new Date(),
          setechContent
        ];
        
        setechSheet.appendRow(rowData);
        
        // Format the new row
        const lastRow = setechSheet.getLastRow();
        setechSheet.getRange(lastRow, 4, 1, 1).setWrap(true);
        setechSheet.getRange(lastRow, 1, 1, 4).setVerticalAlignment('top');
        
        if (lastRow % 2 === 0) {
          setechSheet.getRange(lastRow, 1, 1, 4).setBackground('#f8f9fa');
        }
      }
    }
    
    return {
      status: 'success',
      message: '세특이 저장되었습니다.'
    };
    
  } catch (error) {
    return {
      status: 'error',
      message: error.toString()
    };
  }
}

/**
 * Delete all data related to a student
 */
function deleteStudent(studentId) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetsToCheck = [
      { name: '학생 응답', idColIndex: 1 },         // Column 2
      { name: '모둠 친구 도움 사례', idColIndex: 1 }, // Column 2
      { name: '증명 순서 맞추기 설문', idColIndex: 1 }, // Column 2
      { name: '세특 생성', idColIndex: 0 }           // Column 1
    ];
    
    let deletedCount = 0;
    
    sheetsToCheck.forEach(sheetInfo => {
      const sheet = ss.getSheetByName(sheetInfo.name);
      if (sheet) {
        const data = sheet.getDataRange().getValues();
        // Loop backwards to verify deletion doesn't mess up indices
        for (let i = data.length - 1; i >= 1; i--) {
          if (String(data[i][sheetInfo.idColIndex]) === String(studentId)) {
            sheet.deleteRow(i + 1);
            deletedCount++;
          }
        }
      }
    });
    
    return {
      status: 'success',
      message: `학생(${studentId})의 데이터가 삭제되었습니다.`
    };
    
  } catch (error) {
    return {
      status: 'error',
      message: error.toString()
    };
  }
}
