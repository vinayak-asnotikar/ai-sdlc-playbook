// Purpose: Enforces Vibe-Coding architectural limits (max file lines & module headers).
// Exports: main CLI entrypoint returning ExitCode 0 (pass) or 1 (violation).
// Dependencies: Rust standard library only (zero external crates for instant CI compile).

use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::ExitCode;

const DEFAULT_MAX_LINES: usize = 250;

#[derive(Debug)]
pub struct ArchViolation {
    pub file: PathBuf,
    pub reason: String,
}

pub fn audit_file(path: &Path, content: &str, max_lines: usize) -> Vec<ArchViolation> {
    let mut violations = Vec::new();
    let lines: Vec<&str> = content.lines().collect();

     if lines.len() > max_lines {
         violations.push(ArchViolation {
             file: path.to_path_buf(),
             reason: format!(
                 "File has {} lines (exceeds vibe-coding context limit of {} lines; split into smaller modules)",
                 lines.len(),
                 max_lines
             ),
         });
     }

     let has_header = lines
         .iter()
         .take(5)
         .any(|l| l.contains("Purpose:") || l.starts_with("//!") || l.starts_with("/**"));

     if !has_header && !lines.is_empty() {






          violations.push(ArchViolation {
              file: path.to_path_buf(),
              reason: "Missing top-of-file module header comment (`// Purpose:` or `/**`)"
                  .to_string(),
          });
     }

     violations
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    if args.is_empty() {
        println!("Usage: vibe_arch_guard <file1.ts> <file2.rs> ...");
        return ExitCode::SUCCESS;
    }

     let mut all_violations = Vec::new();
     for arg in &args {
         let path = Path::new(arg);
         if let Ok(content) = fs::read_to_string(path) {
             all_violations.extend(audit_file(path, &content, DEFAULT_MAX_LINES));
         }
     }

     if all_violations.is_empty() {
         println!("✓ Vibe Architecture Guard passed ({} file(s) within 250-line context budget).", args.len());
         ExitCode::SUCCESS
     } else {
         eprintln!("✗ Vibe Architecture Guard failed ({} violation(s)):", all_violations.len());
         for v in all_violations {
              eprintln!(" [{}] {}", v.file.display(), v.reason);
         }
         ExitCode::from(1)
     }
}
