package com.agridemand.backend.config;

import java.security.Principal;

public record SessionIdentity(String email, long version) implements Principal {
    @Override
    public String getName() {
        return email;
    }
}
