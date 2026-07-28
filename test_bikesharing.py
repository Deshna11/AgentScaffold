import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
SRC_ROOT = PROJECT_ROOT / "src"

sys.path.insert(0, str(SRC_ROOT))
from dataclasses import asdict

from scanner.project_scanner import ProjectScanner
from generator.scaffold_generator import ScaffoldGenerator

repository_path = r"C:\Plugin\Bikesharing"

scanner = ProjectScanner(repository_path)
project_profile = scanner.scan()

generator = ScaffoldGenerator(
    project_path=repository_path,
    scan_result=asdict(project_profile),
)

result = generator.generate()

print(result)