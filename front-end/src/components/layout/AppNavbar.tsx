import { useState } from "react";

function AppNavbar() {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen((prev) => !prev);
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm px-3 px-md-4">
      <div className="container-fluid">
        <span className="navbar-brand mb-0 h5 text-primary fw-bold">
          Todo List Intern SRT
        </span>

        <div className="position-relative ms-auto">
          <button
            type="button"
            className="btn p-0 border-0 bg-transparent"
            onClick={toggleProfileMenu}
            aria-expanded={isProfileMenuOpen}
            aria-label="Mo menu ung vien"
          >
            <img
              src="https://res.cloudinary.com/dus85dyli/image/upload/v1782732593/145348246_zhmuvw.jpg"
              alt="Ung vien"
              className="candidate-avatar"
            />
          </button>

          {isProfileMenuOpen && (
            <div className="candidate-menu card shadow-sm">
              <div className="card-body p-3">
                <p className="mb-1 fw-semibold">Thong tin ung vien</p>
                <p className="mb-2 small text-muted">
                  Ung vien Intern Developer
                </p>

                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                  >
                    Xem CV
                  </button>
                  <a
                    href="https://thoai-portfolio.duckdns.org/"
                    target="_blank"
                    className="btn btn-outline-primary btn-sm"
                  >
                    Xem Portfolio
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                  >
                    Lien he nhanh
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;
