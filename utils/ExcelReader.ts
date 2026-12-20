import path from 'node:path';
import * as XLSX from 'xlsx';

export interface TestCaseRow {
  'Test Case ID': string;
  'Requirement ID': string;
  'Test Scenario': string;
  Preconditions: string;
  'Test Steps': string;
  'Test Data': string;
  'Expected Result': string;
  Priority: string;
  Type: string;
  Automate: string;
  [key: string]: string;
}

export class ExcelReader {
  static readRows(filePath: string, sheetName: string): TestCaseRow[] {
    const resolvedPath = path.resolve(filePath);
    const workbook = XLSX.readFile(resolvedPath);
    if (!workbook.SheetNames.includes(sheetName)) {
      throw new Error(`Sheet "${sheetName}" was not found in ${resolvedPath}`);
    }

    return XLSX.utils.sheet_to_json<TestCaseRow>(workbook.Sheets[sheetName], {
      defval: '',
    });
  }

  static readTestCases(): TestCaseRow[] {
    return ExcelReader.readRows(
      path.join(process.cwd(), 'test-cases', 'QuickTask_TestCases.xlsx'),
      'TestCases',
    );
  }
}
