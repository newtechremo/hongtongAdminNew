#!/usr/bin/env python3
"""
프롬프트 파일 생성기
"""

import time
from pathlib import Path
from typing import List, Dict, Tuple
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)


class PromptGenerator:
    def __init__(self):
        self.context_prompt = Path("prompt/prompt_context_loading.txt")
        self.task_template = Path("prompt/prompt_task_template.txt")
        self.verification_prompt = Path("prompt/prompt_file_creation.txt")
        self.subtask_file = Path("prompt/docs_subtask.txt")
        self.output_dir = Path("prompt/docs")

    def load_templates(self) -> Tuple[str, str, str]:
        context = self.context_prompt.read_text(encoding='utf-8')
        task = self.task_template.read_text(encoding='utf-8')
        verification = self.verification_prompt.read_text(encoding='utf-8')
        return context, task, verification

    def load_subtasks(self) -> List[Dict[str, str]]:
        content = self.subtask_file.read_text(encoding='utf-8')
        lines = content.strip().split('\n')

        tasks = []
        for line in lines[1:]:
            parts = line.split('|')
            if len(parts) >= 5:
                tasks.append({
                    'order': parts[0],
                    'priority': parts[1],
                    'type': parts[2],
                    'name': parts[3],
                    'path': parts[4]
                })
        return tasks

    def get_save_path(self, task: Dict[str, str]) -> str:
        path = task['path']
        if task['type'].upper() == 'FOLDER':
            return f"./docs{path}/README.md"
        else:
            return f"./docs{path}.md"

    def get_priority_instruction(self, priority: str) -> str:
        instructions = {
            'P0': "- Analyze EVERY detail exhaustively\n   - Document all classes, methods, functions, constants\n   - Include complete implementation details\n   - This is critical infrastructure",
            'P1': "- Provide comprehensive analysis\n   - Document all significant components\n   - Include main implementation logic\n   - This is core business functionality",
            'P2': "- Provide standard analysis\n   - Focus on main interfaces and key logic\n   - Document important functions and classes\n   - This is supporting functionality",
            'P3': "- Provide focused analysis\n   - Document public APIs and key utilities\n   - Focus on usage rather than implementation\n   - This is utility/configuration code"
        }
        return instructions.get(priority, instructions['P2'])

    def create_task_prompt(self, task: Dict[str, str], task_number: int) -> str:
        template = self.task_template.read_text(encoding='utf-8')

        prompt = template.replace('{TASK_NUMBER}', str(task_number))
        prompt = prompt.replace('{COMPONENT_NAME}', task['name'])
        prompt = prompt.replace('{COMPONENT_PATH}', "." + task['path'])
        prompt = prompt.replace('{COMPONENT_TYPE}', task['type'])
        prompt = prompt.replace('{PRIORITY}', task['priority'])
        prompt = prompt.replace('{PRIORITY_INSTRUCTION}', self.get_priority_instruction(task['priority']))
        prompt = prompt.replace('{SAVE_PATH}', self.get_save_path(task))

        return prompt

    def create_batch_prompt(self, tasks: List[Dict[str, str]]) -> str:
        context, _, verification = self.load_templates()

        full_prompt = context + "\n"

        for i, task in enumerate(tasks, 1):
            task_prompt = self.create_task_prompt(task, i)
            full_prompt += task_prompt + "\n"

        full_prompt += verification

        full_prompt += "\n\n# Exit after completion\nexit\n"

        return full_prompt

    def run(self) -> None:
        print("프롬프트 파일 생성기")
        print("=" * 60)

        # 출력 디렉토리 생성
        self.output_dir.mkdir(parents=True, exist_ok=True)
        print(f"✅ 출력 디렉토리: {self.output_dir}")

        # 템플릿 확인
        templates = [self.context_prompt, self.task_template, self.verification_prompt]
        for template in templates:
            if not template.exists():
                print(f"❌ 템플릿 파일 누락: {template}")
                return

        # 작업 로드
        all_tasks = self.load_subtasks()
        print(f"\n📋 총 {len(all_tasks)}개 작업")

        # 3개씩 배치 처리
        batch_size = 3
        prompt_files = []

        for i in range(0, len(all_tasks), batch_size):
            batch_num = i // batch_size + 1
            batch_tasks = all_tasks[i:i + batch_size]

            print(f"\n배치 {batch_num} - 작업 {i + 1}-{i + len(batch_tasks)}")

            # 프롬프트 생성
            prompt = self.create_batch_prompt(batch_tasks)

            # 파일로 저장
            prompt_file = self.output_dir / f"batch_{batch_num:03d}.md"
            prompt_file.write_text(prompt, encoding='utf-8')
            prompt_files.append(prompt_file.name)

            print(f"✅ 생성됨: {prompt_file}")

        # 실행 스크립트 정보 출력
        print(f"\n📄 총 {len(prompt_files)}개 프롬프트 파일 생성됨")
        print("\n실행: ./run_prompts.sh")


if __name__ == "__main__":
    generator = PromptGenerator()
    generator.run()