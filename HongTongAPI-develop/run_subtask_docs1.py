#!/usr/bin/env python3
"""
Claude Code Documentation Task Runner - Optimized Version
"""

import subprocess
import sys
import time
from pathlib import Path
from typing import List, Tuple
import logging
import tempfile
import os

# Logging setup
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class ClaudeCodeRunner:
    def __init__(self, batch_size: int = 3):
        self.batch_size = batch_size
        self.completed_tasks = []
        self.prompt_template = Path("prompt/individual_doc_task.txt").read_text() if Path(
            "prompt/individual_doc_task.txt").exists() else self.get_default_prompt_template()

    def get_default_prompt_template(self) -> str:
        """간소화된 프롬프트 템플릿"""
        return """# Component Documentation Task

    ## Prerequisites
    Read system documentation in docs/ folder before starting.

    ## Tasks to Document:
    {tasks}

    ## Requirements:
    - For folders: Create docs/[folder_path]/README.md
    - For files: Create docs/[file_path]/[filename].md
    - Include purpose, structure, dependencies, and reconstruction notes
    - No code copying, only descriptions

    Begin documentation following the structured approach."""

    def read_task_list(self, file_path: str) -> List[Tuple[str, str, str, str, str]]:
        """Read task list from file"""
        tasks = []
        file_path = Path(file_path)

        if not file_path.exists():
            logger.error(f"Task file not found: {file_path}")
            sys.exit(1)

        with open(file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()

        # Skip header if present
        start_idx = 1 if lines and lines[0].startswith("Order|Priority") else 0

        for line in lines[start_idx:]:
            line = line.strip()
            if line:
                parts = line.split('|')
                if len(parts) >= 5:
                    tasks.append(tuple(part.strip() for part in parts[:5]))

        logger.info(f"Loaded {len(tasks)} tasks")
        return tasks

    def create_batch_prompt(self, tasks: List[Tuple[str, str, str, str, str]]) -> str:
        """Create prompt for batch"""
        task_list = []
        for i, (order, priority, task_type, name, path) in enumerate(tasks, 1):
            task_list.append(f"{i}. [{task_type}] {path} (Priority: {priority})")

        tasks_str = "\n".join(task_list)
        return self.prompt_template.format(tasks=tasks_str)

    def execute_claude_code(self, prompt: str, batch_num: int) -> bool:
        """Execute Claude Code with improved handling"""
        try:
            # Save prompt to temporary file to avoid shell escaping issues
            with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as tmp:
                tmp.write(prompt)
                tmp_path = tmp.name

            # Execute claude with prompt file
            logger.info(f"Executing batch {batch_num}...")

            # Use subprocess with proper streaming
            process = subprocess.Popen(
                ['claude', '-p', f'@{tmp_path}'],  # @ prefix for file input
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                bufsize=1  # Line buffered
            )

            # Stream output in real-time
            while True:
                output = process.stdout.readline()
                if output == '' and process.poll() is not None:
                    break
                if output:
                    print(output.strip())

            # Get remaining output
            stderr = process.stderr.read()
            if stderr:
                logger.error(f"Error output: {stderr}")

            # Clean up temp file
            os.unlink(tmp_path)

            return process.returncode == 0

        except FileNotFoundError:
            logger.error("Claude not found. Install with: npm install -g @anthropic-ai/claude-code")
            return False
        except Exception as e:
            logger.error(f"Execution error: {e}")
            return False

    def verify_output(self, tasks: List[Tuple]) -> int:
        """Verify documentation files were created"""
        created_count = 0
        for _, _, task_type, name, path in tasks:
            if task_type == "FOLDER":
                doc_path = Path(f"docs{path}/README.md")
            else:
                filename = Path(path).name
                doc_path = Path(f"docs{path}/{filename}.md")

            if doc_path.exists():
                created_count += 1
                logger.info(f"✓ Created: {doc_path}")
            else:
                logger.warning(f"✗ Missing: {doc_path}")

        return created_count

    def run(self, task_file: str = "prompt/docs_subtask.txt"):
        """Main execution function"""
        # Read tasks
        tasks = self.read_task_list(task_file)
        if not tasks:
            logger.warning("No tasks found")
            return

        # Process in batches
        total_batches = (len(tasks) + self.batch_size - 1) // self.batch_size

        for i in range(0, len(tasks), self.batch_size):
            batch = tasks[i:i + self.batch_size]
            batch_num = (i // self.batch_size) + 1

            logger.info(f"\n{'=' * 60}")
            logger.info(f"Batch {batch_num}/{total_batches}: {len(batch)} tasks")
            logger.info(f"Processing: {[task[3] for task in batch]}")
            logger.info(f"{'=' * 60}\n")

            # Create and execute prompt
            prompt = self.create_batch_prompt(batch)
            success = self.execute_claude_code(prompt, batch_num)

            if success:
                # Verify outputs after short delay
                time.sleep(2)
                created = self.verify_output(batch)
                self.completed_tasks.extend(batch)
                logger.info(f"Batch {batch_num} completed: {created}/{len(batch)} files created")
            else:
                logger.warning(f"Batch {batch_num} failed")

            # Rate limit delay
            if i + self.batch_size < len(tasks):
                logger.info("Waiting 5 seconds...")
                time.sleep(5)

        # Final summary
        logger.info(f"\n{'=' * 60}")
        logger.info(f"Documentation complete: {len(self.completed_tasks)}/{len(tasks)} tasks")
        logger.info(f"{'=' * 60}")


def main():
    """Entry point with argument handling"""
    import argparse

    parser = argparse.ArgumentParser(description='Run Claude documentation tasks')
    parser.add_argument('--batch-size', type=int, default=3, help='Tasks per batch')
    parser.add_argument('--task-file', default='prompt/docs_subtask.txt', help='Task list file')
    args = parser.parse_args()

    runner = ClaudeCodeRunner(batch_size=args.batch_size)
    runner.run(args.task_file)


if __name__ == "__main__":
    main()