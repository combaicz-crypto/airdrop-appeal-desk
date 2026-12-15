# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
"""Appeal Desk demonstration contract (GPL edition). Demonstration appeal filed by the builder.

This demonstration project is released under the GNU General Public License version 3 (GPL-3.0).
The source code of this demonstration project is published under the GNU General Public License version 3, not under the MIT License.
It is a throwaway Studionet contract deployed only to serve as public evidence for the Airdrop Appeal Desk demo.
It stores nothing and has no purpose beyond that demonstration.
"""

from genlayer import *


class AppealDemoNote(gl.Contract):
    note: str

    def __init__(self):
        self.note = "GPL edition"

    @gl.public.view
    def get_note(self) -> str:
        return self.note
