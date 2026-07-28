import os
import json
from typing import Dict, Any, Optional

class LLMClient:
    def __init__(
        self,
        provider: str,
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.provider = provider.lower()
        self.api_key = api_key
        self.api_base = api_base
        self.model = model

    def generate_response(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        json_schema: Optional[Dict[str, Any]] = None,
    ) -> str:
        if self.provider == "gemini":
            return self._call_gemini(prompt, system_instruction, json_schema)
        elif self.provider == "openai":
            return self._call_openai(prompt, system_instruction, json_schema)
        elif self.provider == "anthropic":
            return self._call_anthropic(prompt, system_instruction, json_schema)
        elif self.provider in ["local", "ollama"]:
            return self._call_local(prompt, system_instruction, json_schema)
        else:
            raise ValueError(f"Unknown LLM provider: {self.provider}")

    def _call_gemini(self, prompt: str, system_instruction: Optional[str], json_schema: Optional[Dict[str, Any]]) -> str:
        from google import genai
        from google.genai import types

        key = self.api_key or os.environ.get("GEMINI_API_KEY")
        if not key:
            raise ValueError("Gemini API key is required.")

        client = genai.Client(api_key=key)
        model_name = self.model or "gemini-2.5-flash"

        config_params = {}
        if json_schema:
            config_params["response_mime_type"] = "application/json"
            def clean_schema(s):
                if isinstance(s, dict):
                    s.pop("additionalProperties", None)
                    for v in s.values():
                        clean_schema(v)
                elif isinstance(s, list):
                    for v in s:
                        clean_schema(v)
            import copy
            cleaned = copy.deepcopy(json_schema)
            clean_schema(cleaned)
            config_params["response_schema"] = cleaned
            prompt += "\n\nCRITICAL: Respond ONLY with a valid JSON object matching the requested schema."

        if system_instruction:
            config_params["system_instruction"] = system_instruction

        config = types.GenerateContentConfig(**config_params) if config_params else None

        import time
        for attempt in range(4):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config
                )
                return response.text
            except Exception as e:
                err_msg = str(e)
                if "503" in err_msg or "UNAVAILABLE" in err_msg or "high demand" in err_msg:
                    if attempt < 3:
                        time.sleep(3 * (attempt + 1))
                        continue
                raise

    def _call_openai(self, prompt: str, system_instruction: Optional[str], json_schema: Optional[Dict[str, Any]]) -> str:
        from openai import OpenAI

        key = self.api_key or os.environ.get("OPENAI_API_KEY")
        if not key:
            raise ValueError("OpenAI API key is required.")

        client = OpenAI(api_key=key, base_url=self.api_base)
        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        model_name = self.model or "gpt-4o-mini"

        extra_args = {}
        if json_schema:
            extra_args["response_format"] = {"type": "json_object"}
            prompt += "\n\nCRITICAL: Respond ONLY with a valid JSON object matching the requested schema."

        response = client.chat.completions.create(
            model=model_name,
            messages=messages,
            **extra_args
        )
        return response.choices[0].message.content

    def _call_anthropic(self, prompt: str, system_instruction: Optional[str], json_schema: Optional[Dict[str, Any]]) -> str:
        from anthropic import Anthropic

        key = self.api_key or os.environ.get("ANTHROPIC_API_KEY")
        if not key:
            raise ValueError("Anthropic API key is required.")

        client = Anthropic(api_key=key)

        messages = [{"role": "user", "content": prompt}]

        model_name = self.model or "claude-3-5-sonnet-20241022"

        extra_args = {}
        if system_instruction:
            extra_args["system"] = system_instruction

        if json_schema:
            prompt += "\n\nCRITICAL: Respond ONLY with a valid JSON object matching the requested schema. Do not include any other text or markdown block formatting."

        response = client.messages.create(
            model=model_name,
            max_tokens=4000,
            messages=messages,
            **extra_args
        )
        return response.content[0].text

    def _call_local(self, prompt: str, system_instruction: Optional[str], json_schema: Optional[Dict[str, Any]]) -> str:
        from openai import OpenAI

        base_url = self.api_base or "http://localhost:11434/v1"
        key = self.api_key or "ollama"

        client = OpenAI(api_key=key, base_url=base_url)
        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        model_name = self.model or "llama3"

        extra_args = {}
        if json_schema:
            extra_args["response_format"] = {"type": "json_object"}
            prompt += "\n\nCRITICAL: Respond ONLY with a valid JSON object matching the requested schema."

        response = client.chat.completions.create(
            model=model_name,
            messages=messages,
            **extra_args
        )
        return response.choices[0].message.content
