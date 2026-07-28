from src.planner.skill_planner import SkillPlanner

class PlannerSelector:
    def plan(self, scan_result, graph):
        return SkillPlanner().plan(scan_result, graph)