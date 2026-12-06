import sys
import os
import importlib.util

# Load parent api.py cleanly without module name conflict
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
parent_api_path = os.path.join(parent_dir, "api.py")

if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)

spec = importlib.util.spec_from_file_location("main_api", parent_api_path)
main_api = importlib.util.module_from_spec(spec)
spec.loader.exec_module(main_api)

app = main_api.app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
