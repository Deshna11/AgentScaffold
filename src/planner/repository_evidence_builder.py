from pathlib import Path


class RepositoryEvidenceBuilder:

    def build(self, scan_result):
        evidence = {}

        evidence["api"] = self._collect_api_paths(
            scan_result
        )

        evidence["frontend"] = (
            self._collect_frontend_paths(
                scan_result
            )
        )

        evidence["database"] = (
            self._collect_database_paths(
                scan_result
            )
        )

        evidence["infrastructure"] = (
            self._collect_infrastructure_paths(
                scan_result
            )
        )

        evidence["execution"] = (
            self._collect_execution_paths(
                scan_result
            )
        )

        return evidence
    
    def _paths(self, scan_result):
        return [
            Path(path)
            for path in scan_result[
                "important_directories"
            ]
        ]
        
    def _collect_api_paths(
        self,
        scan_result,
    ):
        keywords = {
            "api",
            "controller",
            "controllers",
            "route",
            "routes",
            "endpoint",
            "service",
            "services",
        }
    
        paths = []
    
        for path in self._paths(scan_result):
            joined = "/".join(path.parts).lower()
    
            if any(
                keyword in joined
                for keyword in keywords
            ):
                paths.append(str(path))
    
        return sorted(set(paths))
    
    def _collect_api_paths(
        self,
        scan_result,
    ):
        keywords = {
            "api",
            "controller",
            "controllers",
            "route",
            "routes",
            "endpoint",
            "service",
            "services",
        }
    
        paths = []
    
        for path in self._paths(scan_result):
            joined = "/".join(path.parts).lower()
    
            if any(
                keyword in joined
                for keyword in keywords
            ):
                paths.append(str(path))
    
        return sorted(set(paths))
    def _collect_frontend_paths(
        self,
        scan_result,
    ):
        keywords = {
            "component",
            "components",
            "pages",
            "views",
            "hooks",
            "ui",
            "frontend",
        }
    
        paths = []
    
        for path in self._paths(scan_result):
            joined = "/".join(path.parts).lower()
    
            if any(
                keyword in joined
                for keyword in keywords
            ):
                paths.append(str(path))
    
        return sorted(set(paths))
    
    def _collect_database_paths(
        self,
        scan_result,
    ):
        keywords = {
            "model",
            "models",
            "entity",
            "entities",
            "repository",
            "repositories",
            "migration",
            "migrations",
            "db",
            "database",
        }
    
        paths = []
    
        for path in self._paths(scan_result):
            joined = "/".join(path.parts).lower()
    
            if any(
                keyword in joined
                for keyword in keywords
            ):
                paths.append(str(path))
    
        return sorted(set(paths))
    
    def _collect_infrastructure_paths(
        self,
        scan_result,
    ):
        paths = []
    
        for item in scan_result[
            "project_files"
        ]:
            lower = item.lower()
    
            if any(
                keyword in lower
                for keyword in (
                    "docker",
                    "compose",
                    "github",
                    "workflow",
                    "yaml",
                )
            ):
                paths.append(item)
    
        return sorted(set(paths))
    
    def _collect_execution_paths(
        self,
        scan_result,
    ):
        return [
            entry["path"]
            for entry in scan_result[
                "entry_points"
            ]
        ]