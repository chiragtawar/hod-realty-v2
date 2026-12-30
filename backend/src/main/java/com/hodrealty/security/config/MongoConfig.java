package com.hodrealty.security.config;

import com.hodrealty.owner.entity.*;
import com.hodrealty.security.entity.User;
import org.springframework.beans.BeansException;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.convert.SimpleTypeInformationMapper;
import org.springframework.data.convert.TypeInformationMapper;
import org.springframework.data.mapping.Alias;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.core.convert.DefaultMongoTypeMapper;
import org.springframework.data.mongodb.core.convert.MappingMongoConverter;
import org.springframework.data.util.TypeInformation;

import java.util.List;
import java.util.Map;

@Configuration
@EnableMongoAuditing
public class MongoConfig {

    private static final Map<String, Class<?>> LEGACY_CLASS_MAP = Map.of(
            "com.hodrealty.modules.organization.model.Organization", Organization.class,
            "com.hodrealty.modules.organization.model.User", User.class,
            "com.hodrealty.modules.property.model.Property", Property.class,
            "com.hodrealty.modules.property.model.Room", Room.class,
            "com.hodrealty.modules.property.model.Tenant", Tenant.class,
            "com.hodrealty.modules.billing.model.Bill", Bill.class,
            "com.hodrealty.modules.billing.model.Payment", Payment.class,
            "com.hodrealty.modules.billing.model.MeterReading", MeterReading.class,
            "com.hodrealty.modules.operations.model.Complaint", Complaint.class,
            "com.hodrealty.modules.operations.model.Expense", Expense.class
    );

    @Bean
    public BeanPostProcessor legacyMongoTypeMapperPostProcessor() {
        TypeInformationMapper legacyMapper = new TypeInformationMapper() {
            @Override
            public TypeInformation<?> resolveTypeFrom(Alias alias) {
                if (alias.isPresent() && alias.getValue() instanceof String className) {
                    Class<?> target = LEGACY_CLASS_MAP.get(className);
                    if (target != null) {
                        return TypeInformation.of(target);
                    }
                }
                return null;
            }

            @Override
            public Alias createAliasFor(TypeInformation<?> type) {
                return Alias.NONE;
            }
        };

        return new BeanPostProcessor() {
            @Override
            public Object postProcessAfterInitialization(Object bean, String beanName) throws BeansException {
                if (bean instanceof MappingMongoConverter converter) {
                    converter.setTypeMapper(new DefaultMongoTypeMapper(
                            DefaultMongoTypeMapper.DEFAULT_TYPE_KEY,
                            List.of(legacyMapper, new SimpleTypeInformationMapper())
                    ));
                }
                return bean;
            }
        };
    }
}
